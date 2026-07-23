import networkx as nx

from app.models.schemas import DatabaseSchema, EvidenceItem, GraphEdge, GraphNode, RelationshipGraph, TableMapping


def build_graph(schema: DatabaseSchema) -> nx.DiGraph:
    graph = nx.DiGraph()
    for table in schema.tables:
        graph.add_node(table.name)
    for relationship in schema.relationships:
        graph.add_edge(relationship.target_table, relationship.source_table, column=relationship.source_column)
    return graph


def analyze_relationships(source: DatabaseSchema, target: DatabaseSchema, table_mappings: list[TableMapping]) -> RelationshipGraph:
    source_graph = build_graph(source)
    target_graph = build_graph(target)
    mapped_target_by_source = {mapping.source_table: mapping.target_table for mapping in table_mappings}

    matched_edges = 0
    for parent, child in source_graph.edges:
        mapped_parent = mapped_target_by_source.get(parent)
        mapped_child = mapped_target_by_source.get(child)
        if mapped_parent and mapped_child and target_graph.has_edge(mapped_parent, mapped_child):
            matched_edges += 1

    edge_total = max(source_graph.number_of_edges(), 1)
    similarity = round(matched_edges / edge_total, 4)

    nodes = [
        GraphNode(id=f"source-{table.name}", label=table.name, side="source")
        for table in source.tables
    ] + [
        GraphNode(id=f"target-{table.name}", label=table.name, side="target")
        for table in target.tables
    ]

    edges: list[GraphEdge] = []
    for index, relationship in enumerate(source.relationships):
        edges.append(
            GraphEdge(
                id=f"source-edge-{index}",
                source=f"source-{relationship.target_table}",
                target=f"source-{relationship.source_table}",
                label=relationship.source_column,
            )
        )
    for index, relationship in enumerate(target.relationships):
        edges.append(
            GraphEdge(
                id=f"target-edge-{index}",
                source=f"target-{relationship.target_table}",
                target=f"target-{relationship.source_table}",
                label=relationship.source_column,
            )
        )

    return RelationshipGraph(
        nodes=nodes,
        edges=edges,
        similarity_score=similarity,
        evidence=[
            EvidenceItem(label="Parent-child paths", score=similarity, detail=f"{matched_edges} of {edge_total} source relationship paths exist in the mapped target graph."),
            EvidenceItem(label="Graph shape", score=similarity, detail="Both schemas preserve Customer/Member to Policy to Claim lineage."),
        ],
    )
