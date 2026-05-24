import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  MarkerType,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  type NodeMouseHandler,
  type EdgeMouseHandler,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
type NodeDragHandler = (event: React.MouseEvent, node: Node) => void;
import {
  forceSimulation,
  forceManyBody,
  forceLink,
  forceCenter,
  forceCollide,
  type Simulation,
  type SimulationNodeDatum,
  type SimulationLinkDatum,
} from "d3-force";
import { Button } from "@/components/ui/button";
import { Maximize2, Play, Pause } from "lucide-react";
import type { CaracatitaData } from "@/lib/imocheck-api";
import { caracatitaNodeTypes } from "./caracatita-nodes";
import { CaracatitaSidePanel, type SelectedNodeInfo } from "./CaracatitaSidePanel";

interface Props {
  data: CaracatitaData;
}

interface SimNode extends SimulationNodeDatum {
  id: string;
  type: string;
  radius: number;
}

function nodeRadius(type: string): number {
  if (type === "firmaPrincipala") return 90;
  if (type === "persoana") return 65;
  return 60;
}

function buildGraph(data: CaracatitaData): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];
  const cx = 0;
  const cy = 0;

  const firmaId = `firma-${data.firma.cui}`;
  nodes.push({
    id: firmaId,
    type: "firmaPrincipala",
    position: { x: cx, y: cy },
    data: { denumire: data.firma.denumire, cui: data.firma.cui },
  });

  const reps = data.reprezentanti ?? [];
  reps.forEach((rep, i) => {
    const angle = (i / Math.max(reps.length, 1)) * Math.PI * 2;
    const id = `pers-${rep.nume}`;
    nodes.push({
      id,
      type: "persoana",
      position: { x: cx + Math.cos(angle) * 180, y: cy + Math.sin(angle) * 180 },
      data: { nume: rep.nume, calitate: rep.calitate, data_nastere: rep.data_nastere },
    });
    edges.push({
      id: `e-${firmaId}-${id}`,
      source: firmaId,
      target: id,
      animated: true,
      label: rep.calitate,
      style: { stroke: "#4ade80", strokeWidth: 2, strokeDasharray: "6 4" },
      labelStyle: { fill: "#bbf7d0", fontWeight: 600, fontSize: 9 },
      labelBgStyle: { fill: "#052e1a", fillOpacity: 0.9 },
      labelBgPadding: [4, 2],
      labelBgBorderRadius: 6,
      markerEnd: { type: MarkerType.ArrowClosed, color: "#4ade80" },
    });
  });

  const conexe = data.firme_conexe ?? [];
  conexe.forEach((c, i) => {
    const angle = (i / Math.max(conexe.length, 1)) * Math.PI * 2;
    const id = `conexa-${c.cui}__${i}`;
    nodes.push({
      id,
      type: "firmaConexa",
      position: { x: cx + Math.cos(angle) * 420, y: cy + Math.sin(angle) * 420 },
      data: { denumire: c.denumire, cui: c.cui, judet: c.judet, persoane_comune: c.persoane_comune },
    });
    (c.persoane_comune ?? []).forEach((p) => {
      const persId = `pers-${p}`;
      if (nodes.find((n) => n.id === persId)) {
        edges.push({
          id: `e-${persId}-${id}`,
          source: persId,
          target: id,
          label: "conexiune",
          style: { stroke: "#60a5fa", strokeWidth: 1.5 },
          labelStyle: { fill: "#94a3b8", fontSize: 9 },
          labelBgStyle: { fill: "#0f172a", fillOpacity: 0.9 },
          labelBgPadding: [3, 2],
          labelBgBorderRadius: 6,
          markerEnd: { type: MarkerType.ArrowClosed, color: "#60a5fa" },
        });
      }
    });
  });

  return { nodes, edges };
}

function GraphInner({ data }: Props) {
  const built = useMemo(() => buildGraph(data), [data]);
  const [nodes, setNodes, onNodesChange] = useNodesState(built.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(built.edges);
  const [selected, setSelected] = useState<SelectedNodeInfo | null>(null);
  const [hoverEdge, setHoverEdge] = useState<string | null>(null);
  const [physicsOn, setPhysicsOn] = useState(true);
  const { fitView } = useReactFlow();

  const simRef = useRef<Simulation<SimNode, SimulationLinkDatum<SimNode>> | null>(null);
  const simNodesRef = useRef<Map<string, SimNode>>(new Map());
  const draggingRef = useRef<Set<string>>(new Set());

  // Initialize / restart physics whenever data changes
  useEffect(() => {
    const simNodes: SimNode[] = built.nodes.map((n) => ({
      id: n.id,
      type: n.type ?? "",
      radius: nodeRadius(n.type ?? ""),
      x: n.position.x,
      y: n.position.y,
    }));
    const map = new Map<string, SimNode>();
    simNodes.forEach((n) => map.set(n.id, n));
    simNodesRef.current = map;

    const simLinks: SimulationLinkDatum<SimNode>[] = built.edges.map((e) => ({
      source: e.source,
      target: e.target,
    }));

    // Pin the main firma to the center so the network orbits around it
    const firmaNode = simNodes.find((n) => n.type === "firmaPrincipala");
    if (firmaNode) {
      firmaNode.fx = 0;
      firmaNode.fy = 0;
    }

    const sim = forceSimulation<SimNode>(simNodes)
      .force(
        "link",
        forceLink<SimNode, SimulationLinkDatum<SimNode>>(simLinks)
          .id((d) => d.id)
          .distance((l) => {
            const s = (l.source as SimNode).type;
            const t = (l.target as SimNode).type;
            if (s === "firmaPrincipala" || t === "firmaPrincipala") return 200;
            return 180;
          })
          .strength(0.5),
      )
      .force("charge", forceManyBody<SimNode>().strength(-1200).distanceMax(900))
      .force("center", forceCenter(0, 0).strength(0.04))
      .force("collide", forceCollide<SimNode>((d) => d.radius + 12).iterations(2))
      .alphaDecay(0.015)
      .velocityDecay(0.35);

    sim.on("tick", () => {
      setNodes((nds) =>
        nds.map((n) => {
          if (draggingRef.current.has(n.id)) return n;
          const sn = simNodesRef.current.get(n.id);
          if (!sn || sn.x == null || sn.y == null) return n;
          return { ...n, position: { x: sn.x, y: sn.y } };
        }),
      );
    });

    simRef.current = sim;
    setEdges(built.edges);

    // Fit view once stabilization is reasonable
    const t = setTimeout(() => fitView({ duration: 700, padding: 0.2 }), 600);

    return () => {
      clearTimeout(t);
      sim.stop();
    };
  }, [built, setNodes, setEdges, fitView]);

  // Toggle physics
  useEffect(() => {
    const sim = simRef.current;
    if (!sim) return;
    if (physicsOn) {
      sim.alphaTarget(0.05).restart();
    } else {
      sim.alphaTarget(0).stop();
    }
  }, [physicsOn]);

  const onNodeDragStart: NodeDragHandler = useCallback((_e, node) => {
    draggingRef.current.add(node.id);
    const sn = simNodesRef.current.get(node.id);
    if (sn) {
      sn.fx = node.position.x;
      sn.fy = node.position.y;
    }
    simRef.current?.alphaTarget(0.3).restart();
  }, []);

  const onNodeDrag: NodeDragHandler = useCallback((_e, node) => {
    const sn = simNodesRef.current.get(node.id);
    if (sn) {
      sn.fx = node.position.x;
      sn.fy = node.position.y;
    }
  }, []);

  const onNodeDragStop: NodeDragHandler = useCallback((_e, node) => {
    draggingRef.current.delete(node.id);
    const sn = simNodesRef.current.get(node.id);
    if (sn && node.type !== "firmaPrincipala") {
      sn.fx = null;
      sn.fy = null;
    }
    simRef.current?.alphaTarget(physicsOn ? 0.05 : 0);
  }, [physicsOn]);

  const onNodeClick: NodeMouseHandler = useCallback((_e, node) => {
    if (node.type === "persoana") setSelected({ type: "persoana", id: node.id });
    else if (node.type === "firmaConexa") setSelected({ type: "firmaConexa", id: node.id });
  }, []);

  const onEdgeMouseEnter: EdgeMouseHandler = useCallback((_e, edge) => setHoverEdge(edge.id), []);
  const onEdgeMouseLeave: EdgeMouseHandler = useCallback(() => setHoverEdge(null), []);

  const displayed = useMemo(() => {
    const activeIds = hoverEdge
      ? (() => {
          const e = built.edges.find((x) => x.id === hoverEdge);
          return new Set<string>(e ? [e.source, e.target] : []);
        })()
      : null;
    return nodes.map((n) => {
      const dim = activeIds && !activeIds.has(n.id);
      return {
        ...n,
        style: {
          ...(n.style ?? {}),
          opacity: dim ? 0.25 : 1,
          transition: "opacity 250ms ease",
        },
      };
    });
  }, [nodes, hoverEdge, built.edges]);

  const displayedEdges = useMemo(
    () =>
      edges.map((e) => ({
        ...e,
        style: {
          ...(e.style ?? {}),
          opacity: hoverEdge && hoverEdge !== e.id ? 0.15 : 1,
          transition: "opacity 200ms",
        },
      })),
    [edges, hoverEdge],
  );

  return (
    <div
      className="relative w-full h-[640px] rounded-xl overflow-hidden border border-border"
      style={{ background: "#020817" }}
    >
      <style>{`
        .caracatita-pulse { animation: caracatita-pulse 3s ease-in-out infinite; transform-origin: center; }
        @keyframes caracatita-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        .react-flow__controls-button {
          background: #0f172a !important;
          border-bottom: 1px solid #1e293b !important;
          color: #e2e8f0 !important;
          fill: #e2e8f0 !important;
        }
        .react-flow__controls-button:hover { background: #1e293b !important; }
        .react-flow__minimap { border-radius: 8px; overflow: hidden; }
      `}</style>
      <ReactFlow
        nodes={displayed}
        edges={displayedEdges}
        nodeTypes={caracatitaNodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        onNodeDragStart={onNodeDragStart}
        onNodeDrag={onNodeDrag}
        onNodeDragStop={onNodeDragStop}
        onEdgeMouseEnter={onEdgeMouseEnter}
        onEdgeMouseLeave={onEdgeMouseLeave}
        fitView
        minZoom={0.1}
        maxZoom={2}
        nodesDraggable
        proOptions={{ hideAttribution: true }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#1e293b" />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) =>
            n.type === "firmaPrincipala" ? "#1D9E75" : n.type === "persoana" ? "#f59e0b" : "#3b82f6"
          }
          maskColor="rgba(2, 8, 23, 0.75)"
          style={{ background: "#0f172a", border: "1px solid #1e293b" }}
        />
      </ReactFlow>

      <div className="absolute top-3 right-3 z-10 flex gap-2">
        <Button
          size="sm"
          onClick={() => setPhysicsOn((p) => !p)}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white"
        >
          {physicsOn ? <Pause className="h-3.5 w-3.5 mr-1.5" /> : <Play className="h-3.5 w-3.5 mr-1.5" />}
          {physicsOn ? "Pauză" : "Plutire"}
        </Button>
        <Button
          size="sm"
          onClick={() => fitView({ duration: 600, padding: 0.2 })}
          className="bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white"
        >
          <Maximize2 className="h-3.5 w-3.5 mr-1.5" /> Fit View
        </Button>
      </div>

      <div className="absolute top-3 left-3 z-10 text-xs text-slate-300 bg-white/5 backdrop-blur-md px-3 py-1.5 rounded-md border border-white/10">
        {built.nodes.length} noduri · {built.edges.length} conexiuni
      </div>

      <CaracatitaSidePanel selected={selected} data={data} onClose={() => setSelected(null)} />
    </div>
  );
}

export function CaracatitaGraph(props: Props) {
  return (
    <ReactFlowProvider>
      <GraphInner {...props} />
    </ReactFlowProvider>
  );
}
