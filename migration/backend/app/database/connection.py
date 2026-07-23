import re
from urllib.parse import quote_plus

import pyodbc
from sqlalchemy import create_engine, text
from sqlalchemy.engine import Engine

from app.models.schemas import ConnectionTestResponse, DatabaseConnection, DatabaseType


def normalize_mssql_connection_string(raw_connection_string: str) -> str:
    key_aliases = {
        "data source": "Server",
        "initial catalog": "Database",
        "user id": "Uid",
        "password": "Pwd",
    }
    driver_seen = False
    normalized_parts: list[str] = []

    for part in raw_connection_string.strip().strip(";").split(";"):
        if not part.strip():
            continue
        if "=" not in part:
            normalized_parts.append(part.strip())
            continue

        key, value = part.split("=", 1)
        key_name = key.strip()
        lowered = key_name.lower()
        if lowered == "driver":
            driver_seen = True
        normalized_key = key_aliases.get(lowered, key_name)
        normalized_parts.append(f"{normalized_key}={value.strip()}")

    if not driver_seen:
        normalized_parts.insert(0, f"Driver={{{installed_sql_server_driver()}}}")

    return ";".join(normalized_parts) + ";"


def installed_sql_server_driver() -> str:
    preferred = ["ODBC Driver 18 for SQL Server", "ODBC Driver 17 for SQL Server", "SQL Server"]
    installed = set(pyodbc.drivers())
    for driver in preferred:
        if driver in installed:
            return driver
    return preferred[0]


def mask_sensitive_error(message: str) -> str:
    return re.sub(r"(?i)(pwd|password)\s*=\s*[^;)\]]+", r"\1=***", message)


def add_connection_hint(message: str, connection: DatabaseConnection) -> str:
    lowered = message.lower()
    if "requested instance was not available" in lowered or "08001" in lowered:
        return (
            f"{message} "
            "Check that the SQL Server instance name is correct and that the instance is running. "
            "If you are using a named instance like SQLEXPRESS, SQL Server Browser or a fixed port may be required."
        )
    if "login failed for user" in lowered:
        auth_mode = "Windows Authentication" if connection.use_windows_auth else "SQL Authentication"
        return f"{message} Verify that {auth_mode} is enabled and that the selected login has access to the database."
    return message


def build_sqlalchemy_url(connection: DatabaseConnection) -> str:
    raw_connection_string = connection.connection_string.get_secret_value().strip() if connection.connection_string else ""
    if raw_connection_string:
        raw = quote_plus(normalize_mssql_connection_string(raw_connection_string))
        return f"mssql+pyodbc:///?odbc_connect={raw}"

    if connection.database_type == DatabaseType.postgresql:
        password = quote_plus(connection.password.get_secret_value())
        username = quote_plus(connection.username)
        host = connection.server
        port = connection.port or 5432
        return f"postgresql+psycopg://{username}:{password}@{host}:{port}/{connection.database}"

    server = connection.server.strip()
    if connection.port and "\\" not in server and "," not in server:
        server = f"{server},{connection.port}"

    odbc_parts = [
        f"Driver={{{installed_sql_server_driver()}}}",
        f"Server={server}",
        f"Database={connection.database.strip()}",
        "Encrypt=yes",
        "TrustServerCertificate=yes",
    ]
    if connection.use_windows_auth:
        odbc_parts.append("Trusted_Connection=yes")
        odbc_parts.append("Integrated Security=SSPI")
    else:
        odbc_parts.extend(
            [
                f"Uid={connection.username.strip()}",
                f"Pwd={connection.password.get_secret_value()}",
            ]
        )
    raw = quote_plus(";".join(odbc_parts) + ";")
    return f"mssql+pyodbc:///?odbc_connect={raw}"


def create_database_engine(connection: DatabaseConnection) -> Engine:
    return create_engine(build_sqlalchemy_url(connection), pool_pre_ping=True, pool_size=1, max_overflow=0)


def test_connection(connection: DatabaseConnection) -> ConnectionTestResponse:
    try:
        engine = create_database_engine(connection)
        with engine.connect() as db:
            db.execute(text("SELECT 1"))
        return ConnectionTestResponse(ok=True, message="Connection successful")
    except Exception as exc:  # Keep details short and never include credentials.
        detail = add_connection_hint(mask_sensitive_error(str(exc)), connection)
        auth_mode = "Windows Authentication" if connection.use_windows_auth else "SQL Authentication"
        return ConnectionTestResponse(ok=False, message=f"Connection failed using {auth_mode}: {exc.__class__.__name__}: {detail[:220]}")
