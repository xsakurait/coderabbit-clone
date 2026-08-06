"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import type {
  DiagramType,
  FlowNode,
  FlowEdge,
  SwimLane,
  FlowNote,
  FlowEditorState,
  SelectionTarget,
} from "../types/flow";

// --- ユーティリティ: UUID生成 ---
const genId = () => crypto.randomUUID();

// --- 初期状態 ---
const initialState: FlowEditorState = {
  nodes: [],
  edges: [],
  lanes: [],
  notes: [],
};

// --- PlantUML変換 ---
export const toPlantUml = (state: FlowEditorState, diagramType: DiagramType): string => {
  const lines: string[] = [`@startuml ${diagramType}_diagram`];
  lines.push("skinparam shadowing false");
  lines.push("skinparam backgroundColor #FEFEFE");
  lines.push("");

  const edgeMap = new Map<string, FlowEdge[]>();
  for (const edge of state.edges) {
    if (!edgeMap.has(edge.sourceId)) edgeMap.set(edge.sourceId, []);
    edgeMap.get(edge.sourceId)!.push(edge);
  }

  // --- アクティビティ図 (業務フロー) ---
  if (diagramType === "activity") {
    const sortedLanes = [...state.lanes].sort((a, b) => a.x - b.x);
    const sortedNodes = [...state.nodes].sort((a, b) => a.y - b.y);
    const visited = new Set<string>();

    const emitNode = (node: FlowNode) => {
      if (visited.has(node.id)) return;
      visited.add(node.id);

      if (node.laneId) {
        const lane = state.lanes.find((l) => l.id === node.laneId);
        if (lane) lines.push(`|${lane.label}|`);
      }

      switch (node.type) {
        case "start": lines.push("start"); break;
        case "end": lines.push("stop"); break;
        case "action": lines.push(`:${node.label};`); break;
        case "branch": lines.push(`if (${node.label}) then (yes)`); break;
      }

      const outEdges = edgeMap.get(node.id) || [];
      for (const edge of outEdges) {
        const target = state.nodes.find((n) => n.id === edge.targetId);
        if (target) emitNode(target);
      }
      if (node.type === "branch") lines.push("endif");
    };

    const startNodes = sortedNodes.filter((n) => n.type === "start");
    if (startNodes.length > 0) {
      for (const s of startNodes) emitNode(s);
    } else {
      for (const n of sortedNodes) emitNode(n);
    }
  } 
  // --- 状態遷移図 (画面遷移図) ---
  else if (diagramType === "state") {
    // ノード宣言
    for (const node of state.nodes) {
      if (node.type === "screen") {
        lines.push(`state "${node.label}" as ${node.id.replace(/-/g, "")}`);
      }
    }
    // エッジ (遷移)
    for (const edge of state.edges) {
      const src = state.nodes.find(n => n.id === edge.sourceId);
      const tgt = state.nodes.find(n => n.id === edge.targetId);
      if (!src || !tgt) continue;

      const srcId = src.type === "start" ? "[*]" : src.type === "end" ? "[*]" : src.id.replace(/-/g, "");
      const tgtId = tgt.type === "start" ? "[*]" : tgt.type === "end" ? "[*]" : tgt.id.replace(/-/g, "");
      const label = edge.label ? ` : ${edge.label}` : "";
      lines.push(`${srcId} --> ${tgtId}${label}`);
    }
  }
  // --- コンポーネント図 (全体構成図) ---
  else if (diagramType === "component") {
    // ノード宣言
    for (const node of state.nodes) {
      const safeId = node.id.replace(/-/g, "");
      switch (node.type) {
        case "client":
          lines.push(`node "${node.label}" as ${safeId}`);
          break;
        case "server":
          lines.push(`node "${node.label}" as ${safeId}`);
          break;
        case "database":
          lines.push(`database "${node.label}" as ${safeId}`);
          break;
        case "component":
          lines.push(`component "${node.label}" as ${safeId}`);
          break;
        case "cloud":
          lines.push(`cloud "${node.label}" as ${safeId}`);
          break;
        default:
          lines.push(`rectangle "${node.label}" as ${safeId}`);
          break;
      }
    }
    // エッジ (接続)
    for (const edge of state.edges) {
      const src = state.nodes.find(n => n.id === edge.sourceId);
      const tgt = state.nodes.find(n => n.id === edge.targetId);
      if (!src || !tgt) continue;

      const srcId = src.id.replace(/-/g, "");
      const tgtId = tgt.id.replace(/-/g, "");
      const label = edge.label ? ` : ${edge.label}` : "";
      lines.push(`${srcId} --> ${tgtId}${label}`);
    }
  }

  // ノートの出力
  for (const note of state.notes) {
    lines.push("");
    lines.push("note right");
    for (const line of note.text.split("\n")) {
      lines.push(`  ${line}`);
    }
    lines.push("end note");
  }

  lines.push("");
  lines.push("@enduml");
  return lines.join("\n");
};

// --- Context型定義 ---
type FlowEditorContextType = {
  diagramType: DiagramType;
  state: FlowEditorState;
  selection: SelectionTarget;
  setSelection: (target: SelectionTarget) => void;
  addNode: (type: FlowNode["type"], x: number, y: number, label?: string) => FlowNode;
  updateNode: (id: string, updates: Partial<Omit<FlowNode, "id">>) => void;
  removeNode: (id: string) => void;
  addEdge: (sourceId: string, targetId: string, label?: string) => FlowEdge;
  removeEdge: (id: string) => void;
  addLane: (label: string) => SwimLane;
  updateLane: (id: string, updates: Partial<Omit<SwimLane, "id">>) => void;
  removeLane: (id: string) => void;
  addNote: (x: number, y: number, text: string, targetNodeId?: string | null) => FlowNote;
  updateNote: (id: string, updates: Partial<Omit<FlowNote, "id">>) => void;
  removeNote: (id: string) => void;
  clearAll: () => void;
  undo: () => void;
  canUndo: boolean;
  toPlantUmlText: () => string;
};

const FlowEditorContext = createContext<FlowEditorContextType | undefined>(undefined);

// --- Provider ---
type FlowEditorProviderProps = {
  diagramType?: DiagramType;
  /** 特大ヒントなどで渡す初期キャンバス状態 */
  initialFlowState?: FlowEditorState;
  children: React.ReactNode;
};

export const FlowEditorProvider = ({
  diagramType = "activity",
  initialFlowState,
  children,
}: FlowEditorProviderProps) => {
  const [state, setState] = useState<FlowEditorState>(initialFlowState ?? initialState);
  const [selection, setSelection] = useState<SelectionTarget>(null);
  const [history, setHistory] = useState<FlowEditorState[]>([]);

  const pushHistory = useCallback(() => {
    setHistory((prev) => [...prev.slice(-30), state]);
  }, [state]);

  // --- Nodes ---
  const addNode = useCallback(
    (type: FlowNode["type"], x: number, y: number, label?: string): FlowNode => {
      pushHistory();
      const node: FlowNode = {
        id: genId(),
        type,
        x,
        y,
        label: label ?? (type === "start" ? "開始" : type === "end" ? "終了" : type === "branch" ? "条件?" : "アクション"),
        laneId: null,
      };

      // スイムレーンに自動割り当て
      const matchedLane = state.lanes.find(
        (l) => x >= l.x && x <= l.x + l.width
      );
      if (matchedLane) node.laneId = matchedLane.id;

      setState((prev) => ({ ...prev, nodes: [...prev.nodes, node] }));
      return node;
    },
    [pushHistory, state.lanes]
  );

  const updateNode = useCallback(
    (id: string, updates: Partial<Omit<FlowNode, "id">>) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        nodes: prev.nodes.map((n) => {
          if (n.id !== id) return n;
          const updated = { ...n, ...updates };
          // レーン再判定
          if (updates.x !== undefined) {
            const matchedLane = prev.lanes.find(
              (l) => updated.x >= l.x && updated.x <= l.x + l.width
            );
            updated.laneId = matchedLane ? matchedLane.id : null;
          }
          return updated;
        }),
      }));
    },
    [pushHistory]
  );

  const removeNode = useCallback(
    (id: string) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        nodes: prev.nodes.filter((n) => n.id !== id),
        edges: prev.edges.filter((e) => e.sourceId !== id && e.targetId !== id),
        notes: prev.notes.map((note) =>
          note.targetNodeId === id ? { ...note, targetNodeId: null } : note
        ),
      }));
      setSelection(null);
    },
    [pushHistory]
  );

  // --- Edges ---
  const addEdge = useCallback(
    (sourceId: string, targetId: string, label?: string): FlowEdge => {
      pushHistory();
      const edge: FlowEdge = { id: genId(), sourceId, targetId, label };
      setState((prev) => ({ ...prev, edges: [...prev.edges, edge] }));
      return edge;
    },
    [pushHistory]
  );

  const removeEdge = useCallback(
    (id: string) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        edges: prev.edges.filter((e) => e.id !== id),
      }));
      setSelection(null);
    },
    [pushHistory]
  );

  // --- Lanes ---
  const addLane = useCallback(
    (label: string): SwimLane => {
      pushHistory();
      const existingMaxX = state.lanes.reduce(
        (max, l) => Math.max(max, l.x + l.width),
        0
      );
      const lane: SwimLane = {
        id: genId(),
        label,
        x: existingMaxX,
        width: 200,
      };
      setState((prev) => ({ ...prev, lanes: [...prev.lanes, lane] }));
      return lane;
    },
    [pushHistory, state.lanes]
  );

  const updateLane = useCallback(
    (id: string, updates: Partial<Omit<SwimLane, "id">>) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        lanes: prev.lanes.map((l) => (l.id === id ? { ...l, ...updates } : l)),
      }));
    },
    [pushHistory]
  );

  const removeLane = useCallback(
    (id: string) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        lanes: prev.lanes.filter((l) => l.id !== id),
        nodes: prev.nodes.map((n) =>
          n.laneId === id ? { ...n, laneId: null } : n
        ),
      }));
      setSelection(null);
    },
    [pushHistory]
  );

  // --- Notes ---
  const addNote = useCallback(
    (x: number, y: number, text: string, targetNodeId?: string | null): FlowNote => {
      pushHistory();
      const note: FlowNote = {
        id: genId(),
        x,
        y,
        text,
        targetNodeId: targetNodeId ?? null,
      };
      setState((prev) => ({ ...prev, notes: [...prev.notes, note] }));
      return note;
    },
    [pushHistory]
  );

  const updateNote = useCallback(
    (id: string, updates: Partial<Omit<FlowNote, "id">>) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        notes: prev.notes.map((n) => (n.id === id ? { ...n, ...updates } : n)),
      }));
    },
    [pushHistory]
  );

  const removeNote = useCallback(
    (id: string) => {
      pushHistory();
      setState((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== id),
      }));
      setSelection(null);
    },
    [pushHistory]
  );

  // --- Clear ---
  const clearAll = useCallback(() => {
    pushHistory();
    setState(initialState);
    setSelection(null);
  }, [pushHistory]);

  // --- Undo ---
  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setState(last);
      setSelection(null);
      return prev.slice(0, -1);
    });
  }, []);

  const toPlantUmlText = useCallback(() => toPlantUml(state, diagramType), [state, diagramType]);

  return (
    <FlowEditorContext.Provider
      value={{
        diagramType,
        state,
        selection,
        setSelection,
        addNode,
        updateNode,
        removeNode,
        addEdge,
        removeEdge,
        addLane,
        updateLane,
        removeLane,
        addNote,
        updateNote,
        removeNote,
        clearAll,
        undo,
        canUndo: history.length > 0,
        toPlantUmlText,
      }}
    >
      {children}
    </FlowEditorContext.Provider>
  );
};

export const useFlowEditor = () => {
  const ctx = useContext(FlowEditorContext);
  if (!ctx) throw new Error("useFlowEditor must be used within FlowEditorProvider");
  return ctx;
};
