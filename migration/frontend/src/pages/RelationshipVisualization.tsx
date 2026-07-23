import { Background, Controls, MiniMap, ReactFlow, type Edge, type Node } from "@xyflow/react";
import { useMemo } from "react";
import { ConfidenceBar } from "../components/ConfidenceBar";
import { EvidenceList } from "../components/EvidenceList";
import type { RelationshipGraph } from "../types";

interface RelationshipVisualizationProps {
  graph: RelationshipGraph;
}

export function RelationshipVisualization({ graph }: RelationshipVisualizationProps) {
  const nodes = useMemo<Node[]>(() => {
    const sourceNodes = graph.nodes.filter((node) => node.side === "source");
    const targetNodes = graph.nodes.filter((node) => node.side === "target");
    return [
      ...sourceNodes.map((node, index) => ({
        id: node.id,
        position: { x: 80, y: 80 + index * 120 },
        data: { label: node.label },
        style: { border: "1px solid #16a34a", background: "#ffffff", color: "#0b0f14", borderRadius: 8, fontWeight: 700 },
      })),
      ...targetNodes.map((node, index) => ({
        id: node.id,
        position: { x: 430, y: 80 + index * 120 },
        data: { label: node.label },
        style: { border: "1px solid #dc2626", background: "#ffffff", color: "#0b0f14", borderRadius: 8, fontWeight: 700 },
      })),
    ];
  }, [graph.nodes]);

  const edges = useMemo<Edge[]>(() => graph.edges.map((edge) => ({
    id: edge.id,
    source: edge.source,
    target: edge.target,
    label: edge.label,
    animated: true,
    style: { stroke: edge.source.startsWith("source") ? "#16a34a" : "#dc2626", strokeWidth: 2 },
  })), [graph.edges]);

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_340px]">
      <section className="rounded-lg border border-black/10 bg-white shadow-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-black/10 px-4 py-3">
          <div>
            <h2 className="text-xl font-bold text-ink">Relationship Visualization</h2>
            <p className="mt-1 text-sm text-steel">Source and target entity relationships represented as graph structures.</p>
          </div>
          <ConfidenceBar value={graph.similarity_score} />
        </div>
        <div className="h-[520px]">
          <ReactFlow nodes={nodes} edges={edges} fitView>
            <Background color="#d1d5db" gap={20} />
            <MiniMap pannable zoomable />
            <Controls />
          </ReactFlow>
        </div>
      </section>

      <aside className="rounded-lg border border-black/10 bg-[#f8f8f8] p-4">
        <h3 className="font-bold text-ink">Relationship Analysis</h3>
        <p className="my-3 text-sm leading-6 text-steel">Compares parent-child paths, foreign-key lineage, related entity counts, and graph shape similarity.</p>
        <EvidenceList items={graph.evidence} />
      </aside>
    </div>
  );
}
