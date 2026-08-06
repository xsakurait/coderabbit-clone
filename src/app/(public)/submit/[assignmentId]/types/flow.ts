// 業務フローエディタ用型定義

export type DiagramType = "activity" | "state" | "component";

export type FlowNodeType =
  // activity (業務フロー用)
  | "start"
  | "end"
  | "action"
  | "branch"
  // state (画面遷移図用)
  | "screen"
  // component (システム構成図用)
  | "client"
  | "server"
  | "database"
  | "component"
  | "cloud";

export type FlowNode = {
  id: string;
  type: FlowNodeType;
  x: number;
  y: number;
  label: string;
  laneId: string | null;
};

export type FlowEdge = {
  id: string;
  sourceId: string;
  targetId: string;
  label?: string;
};

export type SwimLane = {
  id: string;
  label: string;
  x: number;
  width: number;
};

export type FlowNote = {
  id: string;
  x: number;
  y: number;
  text: string;
  targetNodeId: string | null;
};

export type FlowEditorState = {
  nodes: FlowNode[];
  edges: FlowEdge[];
  lanes: SwimLane[];
  notes: FlowNote[];
};

export type SelectionTarget =
  | { type: "node"; id: string }
  | { type: "edge"; id: string }
  | { type: "note"; id: string }
  | { type: "lane"; id: string }
  | null;
