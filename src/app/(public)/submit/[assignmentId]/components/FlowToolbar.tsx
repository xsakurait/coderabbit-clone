"use client";

import React from "react";
import { useFlowEditor } from "./FlowEditorContext";

export const FlowToolbar = () => {
  const {
    diagramType,
    addNode,
    addLane,
    addNote,
    clearAll,
    undo,
    canUndo,
    state,
  } = useFlowEditor();

  const handleAddStart = () => addNode("start", 100 + Math.random() * 200, 60);
  const handleAddEnd = () => addNode("end", 100 + Math.random() * 200, Math.max(...state.nodes.map(n => n.y), 100) + 100);
  const handleAddAction = () => addNode("action", 100 + Math.random() * 300, 80 + state.nodes.length * 80);
  const handleAddBranch = () => addNode("branch", 100 + Math.random() * 300, 80 + state.nodes.length * 80);
  const handleAddScreen = () => addNode("screen", 100 + Math.random() * 300, 80 + state.nodes.length * 80, "画面名");
  const handleAddClient = () => addNode("client", 100 + Math.random() * 200, 100 + state.nodes.length * 60, "ブラウザ");
  const handleAddServer = () => addNode("server", 100 + Math.random() * 200, 100 + state.nodes.length * 60, "APIサーバー");
  const handleAddDatabase = () => addNode("database", 100 + Math.random() * 200, 100 + state.nodes.length * 60, "DB");
  const handleAddComponent = () => addNode("component", 100 + Math.random() * 200, 100 + state.nodes.length * 60, "コンポーネント");
  const handleAddCloud = () => addNode("cloud", 100 + Math.random() * 200, 100 + state.nodes.length * 60, "クラウド");

  const handleAddLane = () => {
    const laneCount = state.lanes.length;
    const labels = ["作業メンバー", "担当者", "確認者", "管理者", "システム"];
    const label = labels[laneCount] ?? `レーン${laneCount + 1}`;
    addLane(label);
  };

  const handleAddNote = () => {
    addNote(400 + Math.random() * 100, 100 + Math.random() * 200, "メモを入力...");
  };

  return (
    <div className="flow-toolbar">
      {/* ノード追加 */}
      <div className="flow-toolbar-group">
        {diagramType === "activity" && (
          <>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddStart} title="開始ノード"><span className="flow-toolbar-icon">●</span>開始</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddAction} title="アクションノード"><span className="flow-toolbar-icon">▢</span>アクション</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddBranch} title="分岐ノード"><span className="flow-toolbar-icon">◇</span>分岐</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddEnd} title="終了ノード"><span className="flow-toolbar-icon">◉</span>終了</button>
          </>
        )}
        
        {diagramType === "state" && (
          <>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddStart} title="開始状態"><span className="flow-toolbar-icon">●</span>開始</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddScreen} title="画面ノード"><span className="flow-toolbar-icon">🪟</span>画面</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddEnd} title="終了状態"><span className="flow-toolbar-icon">◉</span>終了</button>
          </>
        )}

        {diagramType === "component" && (
          <>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddClient} title="クライアント"><span className="flow-toolbar-icon">💻</span>クライアント</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddServer} title="サーバー"><span className="flow-toolbar-icon">🖧</span>サーバー</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddDatabase} title="データベース"><span className="flow-toolbar-icon">🛢</span>DB</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddComponent} title="コンポーネント"><span className="flow-toolbar-icon">📦</span>要素</button>
            <button type="button" className="flow-toolbar-btn" onClick={handleAddCloud} title="クラウド"><span className="flow-toolbar-icon">☁</span>クラウド</button>
          </>
        )}
      </div>

      <div className="flow-toolbar-divider" />

      {/* 構造要素 */}
      <div className="flow-toolbar-group">
        {diagramType === "activity" && (
          <button type="button" className="flow-toolbar-btn" onClick={handleAddLane} title="スイムレーンを追加">
            <span className="flow-toolbar-icon">║</span>レーン
          </button>
        )}
        <button type="button" className="flow-toolbar-btn" onClick={handleAddNote} title="ノートを追加">
          <span className="flow-toolbar-icon">📝</span>ノート
        </button>
      </div>

      <div className="flow-toolbar-divider" />

      {/* 操作 */}
      <div className="flow-toolbar-group">
        <button
          type="button"
          className="flow-toolbar-btn"
          onClick={undo}
          disabled={!canUndo}
          title="元に戻す (Ctrl+Z)"
        >
          <span className="flow-toolbar-icon">↩</span>
          戻す
        </button>
        <button
          type="button"
          className="flow-toolbar-btn danger"
          onClick={clearAll}
          disabled={state.nodes.length === 0 && state.lanes.length === 0}
          title="全てクリア"
        >
          <span className="flow-toolbar-icon">🗑</span>
          クリア
        </button>
      </div>
    </div>
  );
};
