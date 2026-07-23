import warnings

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.exc import SAWarning

from app.api.routes import router

warnings.filterwarnings("ignore", category=SAWarning, message=r".*Unrecognized server version info.*")

app = FastAPI(
    title="AI-Assisted Database Migration Intelligence Prototype",
    version="0.1.0",
    description="Prototype APIs for database schema discovery, profiling, matching, and explainable migration recommendations.",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
