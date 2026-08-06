"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import { useFlowEditor } from "./FlowEditorContext";
import { FlowToolbar } from "./FlowToolbar";
import type { FlowNode } from "../types/flow";
import "./FlowCanvas.css";

// --- 定数 ---
const CANVAS_W = 1200;
const CANVAS_H = 800;
const NODE_W = 140;
const NODE_H = 40;
const START_R = 16;
const END_R_OUTER = 16;
const END_R_INNER = 10;
const BRANCH_SIZE = 30;
const NOTE_W = 150;
const NOTE_LINE_H = 16;

// --- ノード中心座標 ---
const nodeCenter = (n: FlowNode) => {
  switch (n.type) {
    case "start":
    case "end":
      return { cx: n.x, cy: n.y };
    case "action":
    case "screen":
    case "client":
    case "server":
    case "database":
    case "component":
    case "cloud":
      return { cx: n.x + NODE_W / 2, cy: n.y + NODE_H / 2 };
    case "branch":
      return { cx: n.x, cy: n.y };
  }
};

type EditingTarget =
  | { kind: "node"; id: string; currentLabel: string }
  | { kind: "note"; id: string; currentText: string }
  | { kind: "lane"; id: string; currentLabel: string }
  | null;

type FlowCanvasProps = {
  onChange?: (plantUml: string) => void;
};

export const FlowCanvas = ({ onChange }: FlowCanvasProps) => {
  const {
    state,
    selection,
    setSelection,
    updateNode,
    removeNode,
    addEdge,
    removeEdge,
    updateNote,
    removeNote,
    updateLane,
    removeLane,
    undo,
    toPlantUmlText,
  } = useFlowEditor();

  const svgRef = useRef<SVGSVGElement>(null);
  const [dragging, setDragging] = useState<{
    type: "node" | "note";
    id: string;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  const [connecting, setConnecting] = useState<{
    sourceId: string;
    mouseX: number;
    mouseY: number;
  } | null>(null);

  const [editing, setEditing] = useState<EditingTarget>(null);
  const [editValue, setEditValue] = useState("");
  const [showPlantUml, setShowPlantUml] = useState(false);

  // PlantUML同期
  useEffect(() => {
    if (onChange) {
      onChange(toPlantUmlText());
    }
  }, [state, onChange, toPlantUmlText]);

  // キーボードショートカット
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (editing) return;

      if (e.key === "Delete" || e.key === "Backspace") {
        if (selection) {
          e.preventDefault();
          if (selection.type === "node") removeNode(selection.id);
          else if (selection.type === "edge") removeEdge(selection.id);
          else if (selection.type === "note") removeNote(selection.id);
          else if (selection.type === "lane") removeLane(selection.id);
        }
      }

      if (e.key === "z" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        undo();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selection, editing, removeNode, removeEdge, removeNote, removeLane, undo]);

  // SVG座標変換
  const getSvgPoint = useCallback(
    (clientX: number, clientY: number) => {
      const svg = svgRef.current;
      if (!svg) return { x: clientX, y: clientY };
      const rect = svg.getBoundingClientRect();
      const scrollParent = svg.parentElement;
      const scrollLeft = scrollParent?.scrollLeft ?? 0;
      const scrollTop = scrollParent?.scrollTop ?? 0;
      return {
        x: clientX - rect.left + scrollLeft,
        y: clientY - rect.top + scrollTop,
      };
    },
    []
  );

  // --- ドラッグ処理 ---
  const handleMouseDown = useCallback(
    (
      e: React.MouseEvent,
      targetType: "node" | "note",
      id: string
    ) => {
      e.stopPropagation();
      if (e.button !== 0) return;

      // 右クリックで接続モード
      if (e.shiftKey && targetType === "node") {
        const pt = getSvgPoint(e.clientX, e.clientY);
        setConnecting({ sourceId: id, mouseX: pt.x, mouseY: pt.y });
        setSelection({ type: "node", id });
        return;
      }

      const pt = getSvgPoint(e.clientX, e.clientY);
      const item =
        targetType === "node"
          ? state.nodes.find((n) => n.id === id)
          : state.notes.find((n) => n.id === id);
      if (!item) return;

      setDragging({
        type: targetType,
        id,
        offsetX: pt.x - item.x,
        offsetY: pt.y - item.y,
      });
      setSelection({ type: targetType, id });
    },
    [getSvgPoint, state.nodes, state.notes, setSelection]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent) => {
      const pt = getSvgPoint(e.clientX, e.clientY);

      if (dragging) {
        const newX = Math.max(0, Math.min(CANVAS_W - 20, pt.x - dragging.offsetX));
        const newY = Math.max(0, Math.min(CANVAS_H - 20, pt.y - dragging.offsetY));

        if (dragging.type === "node") {
          updateNode(dragging.id, { x: newX, y: newY });
        } else {
          updateNote(dragging.id, { x: newX, y: newY });
        }
      }

      if (connecting) {
        setConnecting((prev) =>
          prev ? { ...prev, mouseX: pt.x, mouseY: pt.y } : null
        );
      }
    },
    [dragging, connecting, getSvgPoint, updateNode, updateNote]
  );

  const handleMouseUp = useCallback(
    (e: React.MouseEvent) => {
      if (connecting) {
        // ターゲットノードを見つける
        const pt = getSvgPoint(e.clientX, e.clientY);
        const targetNode = state.nodes.find((n) => {
          const c = nodeCenter(n);
          const dist = Math.sqrt((pt.x - c.cx) ** 2 + (pt.y - c.cy) ** 2);
          return dist < 40 && n.id !== connecting.sourceId;
        });

        if (targetNode) {
          // 重複エッジを防止
          const exists = state.edges.some(
            (e) =>
              e.sourceId === connecting.sourceId &&
              e.targetId === targetNode.id
          );
          if (!exists) {
            addEdge(connecting.sourceId, targetNode.id);
          }
        }
        setConnecting(null);
      }
      setDragging(null);
    },
    [connecting, getSvgPoint, state.nodes, state.edges, addEdge]
  );

  // --- ダブルクリック編集 ---
  const handleNodeDblClick = (id: string) => {
    const node = state.nodes.find((n) => n.id === id);
    if (!node || node.type === "start" || node.type === "end") return;
    setEditing({ kind: "node", id, currentLabel: node.label });
    setEditValue(node.label);
  };

  const handleNoteDblClick = (id: string) => {
    const note = state.notes.find((n) => n.id === id);
    if (!note) return;
    setEditing({ kind: "note", id, currentText: note.text });
    setEditValue(note.text);
  };

  const handleLaneDblClick = (id: string) => {
    const lane = state.lanes.find((l) => l.id === id);
    if (!lane) return;
    setEditing({ kind: "lane", id, currentLabel: lane.label });
    setEditValue(lane.label);
  };

  const handleEditSave = () => {
    if (!editing) return;
    if (editing.kind === "node") {
      updateNode(editing.id, { label: editValue });
    } else if (editing.kind === "note") {
      updateNote(editing.id, { text: editValue });
    } else if (editing.kind === "lane") {
      updateLane(editing.id, { label: editValue });
    }
    setEditing(null);
  };

  const handleEditCancel = () => {
    setEditing(null);
  };

  const handleCanvasClick = () => {
    setSelection(null);
  };

  // --- SVGレンダリング ---
  const renderLanes = () =>
    state.lanes.map((lane) => {
      const isSelected = selection?.type === "lane" && selection.id === lane.id;
      return (
        <g
          key={lane.id}
          className="flow-lane"
          onClick={(e) => {
            e.stopPropagation();
            setSelection({ type: "lane", id: lane.id });
          }}
          onDoubleClick={(e) => {
            e.stopPropagation();
            handleLaneDblClick(lane.id);
          }}
        >
          <rect
            x={lane.x}
            y={0}
            width={lane.width}
            height={CANVAS_H}
            className={`flow-lane-bg ${isSelected ? "selected" : ""}`}
          />
          <text
            x={lane.x + lane.width / 2}
            y={20}
            className="flow-lane-label"
          >
            {lane.label}
          </text>
        </g>
      );
    });

  const renderEdges = () =>
    state.edges.map((edge) => {
      const src = state.nodes.find((n) => n.id === edge.sourceId);
      const tgt = state.nodes.find((n) => n.id === edge.targetId);
      if (!src || !tgt) return null;

      const s = nodeCenter(src);
      const t = nodeCenter(tgt);
      const isSelected = selection?.type === "edge" && selection.id === edge.id;

      // 矢印の角度計算
      const angle = Math.atan2(t.cy - s.cy, t.cx - s.cx);
      const arrowLen = 10;
      const arrowEndX = t.cx - Math.cos(angle) * 20;
      const arrowEndY = t.cy - Math.sin(angle) * 20;

      const a1x = arrowEndX - arrowLen * Math.cos(angle - 0.4);
      const a1y = arrowEndY - arrowLen * Math.sin(angle - 0.4);
      const a2x = arrowEndX - arrowLen * Math.cos(angle + 0.4);
      const a2y = arrowEndY - arrowLen * Math.sin(angle + 0.4);

      return (
        <g key={edge.id}>
          <line
            x1={s.cx}
            y1={s.cy}
            x2={arrowEndX}
            y2={arrowEndY}
            className={`flow-edge-line ${isSelected ? "selected" : ""}`}
            onClick={(e) => {
              e.stopPropagation();
              setSelection({ type: "edge", id: edge.id });
            }}
          />
          <polygon
            points={`${arrowEndX},${arrowEndY} ${a1x},${a1y} ${a2x},${a2y}`}
            className="flow-edge-arrow"
          />
          {edge.label && (
            <text
              x={(s.cx + t.cx) / 2}
              y={(s.cy + t.cy) / 2 - 8}
              className="flow-edge-label"
            >
              {edge.label}
            </text>
          )}
        </g>
      );
    });

  const renderConnectingLine = () => {
    if (!connecting) return null;
    const src = state.nodes.find((n) => n.id === connecting.sourceId);
    if (!src) return null;
    const s = nodeCenter(src);
    return (
      <line
        x1={s.cx}
        y1={s.cy}
        x2={connecting.mouseX}
        y2={connecting.mouseY}
        className="connect-temp-line"
      />
    );
  };

  const renderNodes = () =>
    state.nodes.map((node) => {
      const isSelected = selection?.type === "node" && selection.id === node.id;
      const isDragging = dragging?.type === "node" && dragging.id === node.id;

      const sharedProps = {
        onMouseDown: (e: React.MouseEvent) => handleMouseDown(e, "node", node.id),
        onDoubleClick: (e: React.MouseEvent) => {
          e.stopPropagation();
          handleNodeDblClick(node.id);
        },
      };

      switch (node.type) {
        case "start":
          return (
            <g
              key={node.id}
              className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}
              {...sharedProps}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={START_R}
                className="node-start-circle node-shape"
              />
              <text x={node.x} y={node.y + START_R + 16} className="node-label node-start-label">
                {node.label}
              </text>
            </g>
          );

        case "end":
          return (
            <g
              key={node.id}
              className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}
              {...sharedProps}
            >
              <circle
                cx={node.x}
                cy={node.y}
                r={END_R_OUTER}
                className="node-end-outer node-shape"
              />
              <circle
                cx={node.x}
                cy={node.y}
                r={END_R_INNER}
                className="node-end-inner"
              />
              <text x={node.x} y={node.y + END_R_OUTER + 16} className="node-label node-end-label">
                {node.label}
              </text>
            </g>
          );

        case "action":
          return (
            <g
              key={node.id}
              className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}
              {...sharedProps}
            >
              <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H} className="node-action-rect node-shape" />
              <text x={node.x + NODE_W / 2} y={node.y + NODE_H / 2} className="node-label">{node.label}</text>
            </g>
          );

        case "branch":
          return (
            <g
              key={node.id}
              className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`}
              {...sharedProps}
            >
              <polygon points={`${node.x},${node.y - BRANCH_SIZE} ${node.x + BRANCH_SIZE},${node.y} ${node.x},${node.y + BRANCH_SIZE} ${node.x - BRANCH_SIZE},${node.y}`} className="node-branch-diamond node-shape" />
              <text x={node.x} y={node.y} className="node-label">{node.label}</text>
            </g>
          );
        
        case "screen":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H + 20} className="node-screen-rect node-shape" />
              <rect x={node.x} y={node.y} width={NODE_W} height={16} className="node-screen-header" />
              <text x={node.x + NODE_W / 2} y={node.y + (NODE_H + 20) / 2 + 5} className="node-label">{node.label}</text>
            </g>
          );

        case "client":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H} className="node-client-rect node-shape" />
              <text x={node.x + NODE_W / 2} y={node.y + NODE_H / 2} className="node-label">💻 {node.label}</text>
            </g>
          );

        case "server":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H + 10} className="node-server-rect node-shape" />
              <text x={node.x + NODE_W / 2} y={node.y + (NODE_H + 10) / 2} className="node-label">🖧 {node.label}</text>
            </g>
          );

        case "database":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <path d={`M ${node.x} ${node.y + 10} A ${NODE_W / 2} 10 0 0 1 ${node.x + NODE_W} ${node.y + 10} L ${node.x + NODE_W} ${node.y + NODE_H + 10} A ${NODE_W / 2} 10 0 0 1 ${node.x} ${node.y + NODE_H + 10} Z`} className="node-database-shape node-shape" />
              <ellipse cx={node.x + NODE_W / 2} cy={node.y + 10} rx={NODE_W / 2} ry={10} className="node-database-top" />
              <text x={node.x + NODE_W / 2} y={node.y + (NODE_H + 20) / 2} className="node-label">{node.label}</text>
            </g>
          );

        case "component":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H} className="node-component-rect node-shape" />
              <rect x={node.x - 10} y={node.y + 8} width={10} height={8} className="node-component-rect" />
              <rect x={node.x - 10} y={node.y + 24} width={10} height={8} className="node-component-rect" />
              <text x={node.x + NODE_W / 2} y={node.y + NODE_H / 2} className="node-label">{node.label}</text>
            </g>
          );

        case "cloud":
          return (
            <g key={node.id} className={`flow-node ${isSelected ? "selected" : ""} ${isDragging ? "dragging" : ""}`} {...sharedProps}>
              <ellipse cx={node.x + NODE_W / 2} cy={node.y + NODE_H / 2} rx={NODE_W / 2 + 10} ry={NODE_H / 2 + 10} className="node-cloud-shape node-shape" />
              <text x={node.x + NODE_W / 2} y={node.y + NODE_H / 2} className="node-label">☁ {node.label}</text>
            </g>
          );
      }
    });

  const renderNotes = () =>
    state.notes.map((note) => {
      const isSelected = selection?.type === "note" && selection.id === note.id;
      const lines = note.text.split("\n");
      const h = Math.max(40, lines.length * NOTE_LINE_H + 16);

      // ターゲットノードへの点線
      let connLine = null;
      if (note.targetNodeId) {
        const target = state.nodes.find((n) => n.id === note.targetNodeId);
        if (target) {
          const tc = nodeCenter(target);
          connLine = (
            <line
              x1={note.x}
              y1={note.y + h / 2}
              x2={tc.cx}
              y2={tc.cy}
              stroke="#ca8a04"
              strokeWidth={1}
              strokeDasharray="4 2"
              opacity={0.5}
            />
          );
        }
      }

      return (
        <g key={note.id}>
          {connLine}
          <g
            className={`flow-note ${isSelected ? "selected" : ""}`}
            onMouseDown={(e) => handleMouseDown(e, "note", note.id)}
            onDoubleClick={(e) => {
              e.stopPropagation();
              handleNoteDblClick(note.id);
            }}
          >
            <rect
              x={note.x}
              y={note.y}
              width={NOTE_W}
              height={h}
              className="note-bg"
            />
            {lines.map((line, i) => (
              <text
                key={i}
                x={note.x + 8}
                y={note.y + 14 + i * NOTE_LINE_H}
                className="note-text"
              >
                {line}
              </text>
            ))}
          </g>
        </g>
      );
    });

  const isEmpty =
    state.nodes.length === 0 &&
    state.lanes.length === 0 &&
    state.notes.length === 0;

  const plantUmlOutput = toPlantUmlText();

  return (
    <div className="flow-editor">
      <FlowToolbar />

      <div className="flow-canvas-wrapper">
        {isEmpty && (
          <div className="flow-empty-placeholder">
            <div className="flow-empty-icon">🔀</div>
            <div className="flow-empty-text">
              ツールバーからノードを追加して業務フローを作成
            </div>
            <div className="flow-empty-sub">
              Shift+ドラッグでノード間を矢印で接続 / ダブルクリックで編集
            </div>
          </div>
        )}
        <svg
          ref={svgRef}
          width={CANVAS_W}
          height={CANVAS_H}
          className={`flow-canvas-svg ${connecting ? "connect-mode" : ""}`}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onClick={handleCanvasClick}
        >
          {/* Arrowhead marker */}
          <defs>
            <marker
              id="arrowhead"
              markerWidth="10"
              markerHeight="7"
              refX="10"
              refY="3.5"
              orient="auto"
            >
              <polygon points="0 0, 10 3.5, 0 7" fill="#6366f1" />
            </marker>
          </defs>

          {renderLanes()}
          {renderEdges()}
          {renderConnectingLine()}
          {renderNodes()}
          {renderNotes()}
        </svg>
      </div>

      {/* ヒントバー */}
      <div className="flow-hint-bar">
        <span>
          <kbd>Shift</kbd>+ドラッグ: ノード接続
        </span>
        <span>
          <kbd>ダブルクリック</kbd>: 編集
        </span>
        <span>
          <kbd>Delete</kbd>: 選択要素を削除
        </span>
        <span>
          <kbd>Ctrl+Z</kbd>: 元に戻す
        </span>
      </div>

      {/* PlantUMLプレビュー */}
      <div className="flow-plantuml-preview">
        <div
          className="flow-plantuml-header"
          onClick={() => setShowPlantUml((v) => !v)}
        >
          <span>📋 PlantUML 出力プレビュー</span>
          <span className="flow-plantuml-toggle">
            {showPlantUml ? "▲ 閉じる" : "▼ 開く"}
          </span>
        </div>
        {showPlantUml && (
          <div className="flow-plantuml-code">{plantUmlOutput}</div>
        )}
      </div>

      {/* テキスト編集モーダル */}
      {editing && (
        <div className="flow-edit-overlay" onClick={handleEditCancel}>
          <div
            className="flow-edit-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h4>
              {editing.kind === "node"
                ? "ノードのラベルを編集"
                : editing.kind === "note"
                  ? "ノートを編集"
                  : "レーン名を編集"}
            </h4>
            {editing.kind === "note" ? (
              <textarea
                className="flow-edit-textarea"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Escape") handleEditCancel();
                }}
              />
            ) : (
              <input
                className="flow-edit-input"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleEditSave();
                  if (e.key === "Escape") handleEditCancel();
                }}
              />
            )}
            <div className="flow-edit-actions">
              <button
                type="button"
                className="flow-edit-btn secondary"
                onClick={handleEditCancel}
              >
                キャンセル
              </button>
              <button
                type="button"
                className="flow-edit-btn primary"
                onClick={handleEditSave}
              >
                保存
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
