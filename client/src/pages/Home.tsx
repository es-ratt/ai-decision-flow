// Signal Desk: the graph is the instrument. Warm paper canvas, ink structure, orange execution signals.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ReactFlow, { Background, Controls, Handle, MarkerType, MiniMap, Position, ReactFlowProvider, addEdge, useEdgesState, useNodesState, type Connection, type Edge, type Node, type NodeProps } from "reactflow";
import "reactflow/dist/style.css";
import { Activity, ArrowDownToLine, ArrowUpFromLine, Bot, Check, ChevronRight, CircleDashed, Clock3, Copy, Crosshair, FileJson, GitBranch, GripVertical, Info, Layers3, Play, Plus, RotateCcw, Save, Settings2, Sparkles, Terminal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";

type DecisionNodeData = { label: string; prompt: string; description: string; kind: "start" | "decision" | "terminal"; status?: "idle" | "active" | "done" | "error"; lastAnswer?: "YES" | "NO" };
type LogItem = { id: string; node: string; answer?: string; detail: string; time: string; status: "idle" | "running" | "success" | "error" };

const starterNodes: Node<DecisionNodeData>[] = [
  { id: "trigger", type: "decision", position: { x: 90, y: 170 }, data: { label: "Inbound request", prompt: "Is this request asking for technical support?", description: "Classify the incoming message", kind: "start", status: "idle" } },
  { id: "support", type: "decision", position: { x: 430, y: 55 }, data: { label: "Support triage", prompt: "Does the issue require an engineering response?", description: "Route technical questions", kind: "decision", status: "idle" } },
  { id: "sales", type: "decision", position: { x: 430, y: 290 }, data: { label: "Sales qualification", prompt: "Is there a clear purchase intent?", description: "Route commercial requests", kind: "decision", status: "idle" } },
  { id: "engineer", type: "decision", position: { x: 780, y: -15 }, data: { label: "Engineering queue", prompt: "", description: "Terminal route", kind: "terminal", status: "idle" } },
  { id: "human", type: "decision", position: { x: 780, y: 170 }, data: { label: "Human review", prompt: "", description: "Terminal route", kind: "terminal", status: "idle" } },
  { id: "crm", type: "decision", position: { x: 780, y: 355 }, data: { label: "CRM follow-up", prompt: "", description: "Terminal route", kind: "terminal", status: "idle" } },
];

const starterEdges: Edge[] = [
  { id: "trigger-support", source: "trigger", target: "support", label: "YES", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-yes" },
  { id: "trigger-sales", source: "trigger", target: "sales", label: "NO", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-no" },
  { id: "support-engineer", source: "support", target: "engineer", label: "YES", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-yes" },
  { id: "support-human", source: "support", target: "human", label: "NO", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-no" },
  { id: "sales-crm", source: "sales", target: "crm", label: "YES", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-yes" },
  { id: "sales-human", source: "sales", target: "human", label: "NO", type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, className: "edge-no" },
];

function DecisionNode({ data, selected }: NodeProps<DecisionNodeData>) {
  const isTerminal = data.kind === "terminal";
  return <div className={`decision-node ${data.status ?? "idle"} ${data.kind} ${selected ? "selected" : ""}`}>
    <Handle type="target" position={Position.Left} className="node-handle" />
    <div className="node-topline"><span className="node-index">{data.kind === "start" ? "01" : data.kind === "terminal" ? "OUT" : "AI"}</span><span className={`node-state ${data.status ?? "idle"}`}><span />{data.status === "active" ? "RUNNING" : data.status === "done" ? "DONE" : data.status === "error" ? "ERROR" : isTerminal ? "ROUTE" : "READY"}</span></div>
    <div className="node-title">{data.label}</div>
    <div className="node-desc">{isTerminal ? data.description : data.prompt}</div>
    {!isTerminal && <div className="node-footer"><Bot size={13} /> <span>Returns YES / NO</span>{data.lastAnswer && <b className={data.lastAnswer === "YES" ? "answer-yes" : "answer-no"}>{data.lastAnswer}</b>}</div>}
    <Handle type="source" position={Position.Right} className="node-handle" />
  </div>;
}

const nodeTypes = { decision: DecisionNode };
const timeNow = () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });

function HomeInner() {
  const [nodes, setNodes, onNodesChange] = useNodesState<DecisionNodeData>(starterNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(starterEdges);
  const [selectedId, setSelectedId] = useState("trigger");
  const [logs, setLogs] = useState<LogItem[]>([{ id: "boot", node: "Workspace", detail: "Flow loaded from local state", time: timeNow(), status: "success" as const }]);
  const [isRunning, setIsRunning] = useState(false);
  const [activeEdge, setActiveEdge] = useState<string | null>(null);
  const [runCount, setRunCount] = useState(12);
  const fileInput = useRef<HTMLInputElement>(null);
  const selectedNode = nodes.find((node) => node.id === selectedId) ?? nodes[0];

  useEffect(() => { const stored = localStorage.getItem("decision-flow-v1"); if (stored) { try { const parsed = JSON.parse(stored); setNodes(parsed.nodes); setEdges(parsed.edges); } catch { /* use starter */ } } }, [setNodes, setEdges]);
  const onConnect = useCallback((connection: Connection) => setEdges((eds) => addEdge({ ...connection, type: "smoothstep", markerEnd: { type: MarkerType.ArrowClosed }, label: "YES", className: "edge-yes" }, eds)), [setEdges]);
  const updateSelected = (patch: Partial<DecisionNodeData>) => setNodes((current) => current.map((node) => node.id === selectedId ? { ...node, data: { ...node.data, ...patch } } : node));
  const saveFlow = () => { localStorage.setItem("decision-flow-v1", JSON.stringify({ nodes, edges })); toast.success("Flow saved to this browser"); setLogs((l) => [{ id: crypto.randomUUID(), node: "Workspace", detail: "Saved graph state locally", time: timeNow(), status: "success" as const }, ...l].slice(0, 8)); };
  const resetFlow = () => { setNodes(starterNodes); setEdges(starterEdges); setSelectedId("trigger"); localStorage.removeItem("decision-flow-v1"); toast("Starter flow restored"); };
  const addNode = () => { const id = `node-${Date.now()}`; setNodes((current) => [...current, { id, type: "decision", position: { x: 330, y: 520 }, data: { label: "New decision", prompt: "Does this condition apply?", description: "Describe this step", kind: "decision", status: "idle" } }]); setSelectedId(id); toast.success("Decision node added"); };
  const exportFlow = () => { const blob = new Blob([JSON.stringify({ nodes, edges }, null, 2)], { type: "application/json" }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = "decision-flow.json"; a.click(); URL.revokeObjectURL(url); };
  const importFlow = (event: React.ChangeEvent<HTMLInputElement>) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { try { const parsed = JSON.parse(String(reader.result)); setNodes(parsed.nodes); setEdges(parsed.edges); toast.success("Flow imported"); } catch { toast.error("That JSON file could not be read"); } }; reader.readAsText(file); };

  const runFlow = async () => {
    if (isRunning) return; setIsRunning(true); setLogs([]); setRunCount((n) => n + 1); setNodes((ns) => ns.map((n) => ({ ...n, data: { ...n.data, status: "idle", lastAnswer: undefined } }))); let current = "trigger"; let step = 0;
    while (current && step < 8) { step++; const node = nodes.find((n) => n.id === current); if (!node) break; setNodes((ns) => ns.map((n) => n.id === current ? { ...n, data: { ...n.data, status: "active" } } : n)); setLogs((l) => [...l, { id: crypto.randomUUID(), node: node.data.label, detail: "Inngest step started · evaluating prompt", time: timeNow(), status: "running" as const }]); await new Promise((r) => setTimeout(r, 850));
      if (node.data.kind === "terminal") { setNodes((ns) => ns.map((n) => n.id === current ? { ...n, data: { ...n.data, status: "done" } } : n)); setLogs((l) => [...l, { id: crypto.randomUUID(), node: node.data.label, detail: "Terminal route reached", time: timeNow(), status: "success" as const }]); break; }
      const answer = node.id === "trigger" || node.id === "support" ? "YES" : "NO"; setNodes((ns) => ns.map((n) => n.id === current ? { ...n, data: { ...n.data, status: "done", lastAnswer: answer as "YES" | "NO" } } : n)); const nextEdge = edges.find((e) => e.source === current && e.label === answer); setLogs((l) => [...l, { id: crypto.randomUUID(), node: node.data.label, answer, detail: `Model returned ${answer} · continuing traversal`, time: timeNow(), status: "success" as const }]); if (!nextEdge) break; setActiveEdge(nextEdge.id); await new Promise((r) => setTimeout(r, 450)); current = nextEdge.target; setActiveEdge(null);
    } setIsRunning(false); toast.success("Workflow run completed");
  };

  const displayEdges = useMemo(() => edges.map((edge) => ({ ...edge, animated: edge.id === activeEdge, className: `${edge.className ?? ""} ${edge.id === activeEdge ? "edge-active" : ""}` })), [edges, activeEdge]);
  return <div className="app-shell">
    <header className="topbar"><div className="brand"><div className="brand-mark"><img src="/manus-storage/decision-flow-mark_edfaee27.png" /></div><div><div className="brand-name">DECISION FLOW</div><div className="brand-sub">AI WORKFLOW STUDIO</div></div></div><div className="topbar-meta"><span className="live-dot" /> Local workspace <span className="slash">/</span> v0.7.2</div><div className="top-actions"><Button variant="ghost" size="sm" onClick={resetFlow}><RotateCcw size={15} /> Reset</Button><Button variant="outline" size="sm" onClick={saveFlow}><Save size={15} /> Save</Button><Button size="sm" className="run-button" onClick={runFlow} disabled={isRunning}><Play size={14} fill="currentColor" /> {isRunning ? "Running…" : "Run workflow"}</Button></div></header>
    <div className="workspace"><aside className="left-rail"><div className="rail-label">WORKSPACE</div><button className="rail-item active"><GitBranch size={17} /><span>Flow editor</span></button><button className="rail-item" onClick={() => toast("Execution history is available in the run log") }><Activity size={17} /><span>Runs</span><b>{runCount}</b></button><button className="rail-item" onClick={() => toast("Settings are scoped to this local prototype") }><Settings2 size={17} /><span>Settings</span></button><div className="rail-spacer" /><div className="rail-label">TOOLS</div><button className="rail-item" onClick={addNode}><Plus size={17} /><span>Add decision</span></button><button className="rail-item" onClick={exportFlow}><ArrowDownToLine size={17} /><span>Export JSON</span></button><button className="rail-item" onClick={() => fileInput.current?.click()}><ArrowUpFromLine size={17} /><span>Import JSON</span></button><input ref={fileInput} type="file" accept="application/json" className="hidden" onChange={importFlow} /><div className="rail-footer"><div className="avatar">AE</div><div><strong>Alex Engineer</strong><small>Local operator</small></div></div></aside>
      <main className="canvas-wrap"><div className="canvas-header"><div><div className="eyebrow"><span className="orange-rule" /> WORKFLOW / UNTITLED FLOW</div><h1>Route the request.<br /><em>Inspect the why.</em></h1></div><div className="canvas-stats"><div><span>NODES</span><strong>{nodes.length.toString().padStart(2, "0")}</strong></div><div><span>BRANCHES</span><strong>{edges.length.toString().padStart(2, "0")}</strong></div><div><span>LAST RUN</span><strong>{isRunning ? "NOW" : "2m"}</strong></div></div></div><div className="flow-stage"><ReactFlow nodes={nodes} edges={displayEdges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={(_, node) => setSelectedId(node.id)} fitView fitViewOptions={{ padding: 0.25 }} proOptions={{ hideAttribution: true }}><Background color="#c8c5bc" gap={24} size={1} /><Controls showInteractive={false} /><MiniMap nodeColor={(node) => node.data?.status === "active" ? "#f26b3a" : node.data?.kind === "terminal" ? "#6a8f77" : "#17212b"} maskColor="rgba(246,244,239,0.72)" /></ReactFlow><div className="flow-caption"><Crosshair size={13} /> Drag nodes to compose your decision surface <span>·</span> click a node to inspect</div></div></main>
      <aside className="inspector"><div className="inspector-tabs"><button className="tab active">INSPECTOR</button><button className="tab">SCHEMA</button></div><div className="inspector-body"><div className="inspector-kicker"><span className="orange-rule" /> SELECTED NODE</div><div className="selected-heading"><div className="selected-icon"><Sparkles size={18} /></div><div><h2>{selectedNode?.data.label}</h2><span className="mono">node.{selectedNode?.id}</span></div></div><Separator /><label className="field-label">NODE LABEL<Input value={selectedNode?.data.label ?? ""} onChange={(e) => updateSelected({ label: e.target.value })} /></label><label className="field-label">DECISION PROMPT<Textarea value={selectedNode?.data.prompt ?? ""} onChange={(e) => updateSelected({ prompt: e.target.value })} placeholder="Ask a yes/no question…" /></label><p className="field-hint"><Info size={13} /> The model is constrained to return exactly YES or NO.</p><label className="field-label">STEP DESCRIPTION<Input value={selectedNode?.data.description ?? ""} onChange={(e) => updateSelected({ description: e.target.value })} /></label><div className="branch-summary"><div className="field-label">OUTGOING PATHS</div>{edges.filter((e) => e.source === selectedId).map((edge) => <div className="branch-row" key={edge.id}><span className={edge.label === "YES" ? "pill yes" : "pill no"}>{edge.label}</span><ChevronRight size={14} /><span>{nodes.find((n) => n.id === edge.target)?.data.label ?? "Unconnected"}</span></div>)}{edges.filter((e) => e.source === selectedId).length === 0 && <div className="empty-branch">No outgoing branches yet.</div>}</div><div className="run-card"><div className="run-card-top"><div><span className="field-label">EXECUTION ENGINE</span><strong><span className="engine-dot" /> Inngest step function</strong></div><Terminal size={17} /></div><p>Each AI node runs as an isolated, retryable step. Traversal stops at the first terminal route.</p></div></div><div className="logs-panel"><div className="logs-header"><div><span className="eyebrow"><span className="orange-rule" /> ACTIVITY</span><h3>Run log</h3></div><span className="log-count">{logs.length} events</span></div><div className="logs-list">{logs.length === 0 ? <div className="empty-log"><CircleDashed size={18} /> Run the flow to see execution traces.</div> : logs.map((log) => <div className="log-item" key={log.id}><div className={`log-icon ${log.status}`}>{log.status === "success" ? <Check size={12} /> : log.status === "running" ? <CircleDashed size={13} /> : <Clock3 size={12} />}</div><div className="log-copy"><strong>{log.node}{log.answer && <span className={log.answer === "YES" ? "answer-yes" : "answer-no"}>{log.answer}</span>}</strong><span>{log.detail}</span></div><time>{log.time}</time></div>)}</div></div></aside></div>
  </div>;
}

export default function Home() { return <ReactFlowProvider><HomeInner /></ReactFlowProvider>; }
