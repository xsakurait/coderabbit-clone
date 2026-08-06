"use client";

import React, { useState } from "react";
import { useSubmission } from "../../../providers/SubmissionProvider";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { useRouter } from "next/navigation";

type TabType = "feedback" | "modelAnswer";

export const ReviewSummary = () => {
  const { formData, evaluationResult, resetForm } = useSubmission();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabType>("feedback");

  if (!evaluationResult) return null;

  const { score, feedback, modelAnswer } = evaluationResult;

  // 点数に基づく色分け
  const getScoreColor = (s: number) => {
    if (s >= 80) return "var(--success-color)";
    if (s >= 50) return "#f59e0b"; // オレンジ
    return "#ef4444"; // 赤
  };

  const handleBackToTop = () => {
    resetForm();
    router.push("/");
  };

  return (
    <div className="review-summary-container animated-scale-up">
      <div className="review-grid">
        
        {/* 左カラム: ユーザーの入力内容 */}
        <div className="review-left">
          <div className="card" style={{ height: "100%", overflowY: "auto", maxHeight: "80vh" }}>
            <h3 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "1.5rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "0.5rem" }}>
              提出した設計成果物
            </h3>
            <div className="submitted-data">
              {Object.entries(formData).map(([key, value]) => {
                if (!value || value.trim() === "") return null;
                // デフォルトのテンプレートテキストと同じ場合はスキップするか、そのまま表示するか
                // ここでは入力があるものは全て表示
                return (
                  <div key={key} style={{ marginBottom: "1.5rem", padding: "1rem", backgroundColor: "var(--bg-color)", borderRadius: "var(--radius)", border: "1px solid var(--border-color)" }}>
                    <h4 style={{ color: "var(--primary-color)", marginBottom: "0.75rem", fontSize: "1.1rem" }}>{key}</h4>
                    <pre style={{ whiteSpace: "pre-wrap", fontSize: "0.9rem", color: "var(--text-color)", fontFamily: "monospace", margin: 0 }}>
                      {value}
                    </pre>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* 右カラム: AIレビュー結果 */}
        <div className="review-right">
          {/* スコアヘッダー */}
          <div className="score-header card" style={{ borderColor: getScoreColor(score), borderLeftWidth: "8px", borderLeftStyle: "solid" }}>
            <div className="score-circle" style={{ backgroundColor: getScoreColor(score) + "15", color: getScoreColor(score) }}>
              <span className="score-num">{score}</span>
              <span className="score-label">判定スコア</span>
            </div>
            <div className="score-text">
              <h2 style={{ fontSize: "1.75rem", fontWeight: "800", marginBottom: "0.5rem" }}>
                AI 設計レビュー結果
              </h2>
              <p style={{ color: "var(--text-light)", fontSize: "0.95rem" }}>
                提出された要件定義・基本設計・詳細設計の成果物をAIが厳密に分析しました。
              </p>
            </div>
          </div>

          {/* タブ切り替え */}
          <div className="card">
            <div className="tabs-container">
              <button
                type="button"
                onClick={() => setActiveTab("feedback")}
                className={`tab-btn ${activeTab === "feedback" ? "active" : ""}`}
              >
                フィードバック & 改善点 (Feedback)
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("modelAnswer")}
                className={`tab-btn ${activeTab === "modelAnswer" ? "active" : ""}`}
              >
                AI 模範解答 & 設計例 (Model Answer)
              </button>
            </div>

            {/* コンテンツ */}
            <div className="markdown-content">
              {activeTab === "feedback" ? (
                <div className="animated-fade-in">
                  <MarkdownRenderer content={feedback} />
                </div>
              ) : (
                <div className="animated-fade-in">
                  <MarkdownRenderer content={modelAnswer} />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* トップへ戻る */}
      <div style={{ textAlign: "center", marginTop: "3rem" }}>
        <button
          onClick={handleBackToTop}
          className="btn btn-primary"
          style={{
            padding: "1rem 2.5rem",
            fontSize: "1.1rem",
            fontWeight: "700",
            borderRadius: "var(--radius)",
            background: "linear-gradient(135deg, var(--primary-color) 0%, #8b5cf6 100%)",
            border: "none",
            boxShadow: "0 4px 15px rgba(79, 70, 229, 0.3)"
          }}
        >
          新しい課題に挑戦する
        </button>
      </div>

      <style jsx>{`
        .review-summary-container {
          margin-top: 1rem;
          width: 100%;
        }
        
        .review-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 2rem;
        }

        @media (min-width: 1024px) {
          .review-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        .score-header {
          display: flex;
          align-items: center;
          gap: 2rem;
          padding: 2rem;
          margin-bottom: 2rem;
        }
        
        @media (max-width: 600px) {
          .score-header {
            flex-direction: column;
            text-align: center;
            gap: 1rem;
          }
        }
        
        .score-circle {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          width: 120px;
          height: 120px;
          border-radius: 50%;
          border: 4px solid currentColor;
          flex-shrink: 0;
        }
        
        .score-num {
          font-size: 2.75rem;
          font-weight: 900;
          line-height: 1;
        }
        
        .score-label {
          font-size: 0.75rem;
          font-weight: 700;
          margin-top: 0.25rem;
        }
        
        .tabs-container {
          display: flex;
          border-bottom: 2px solid var(--border-color);
          margin-bottom: 1.5rem;
          gap: 0.5rem;
        }
        
        .tab-btn {
          flex: 1;
          padding: 1rem;
          font-size: 1rem;
          font-weight: 700;
          border: none;
          background: none;
          cursor: pointer;
          color: var(--text-light);
          transition: all 0.3s ease;
          border-bottom: 3px solid transparent;
          text-align: center;
        }
        
        .tab-btn.active {
          color: var(--primary-color);
          border-bottom-color: var(--primary-color);
        }
        
        .tab-btn:hover:not(.active) {
          color: var(--text-color);
          background-color: rgba(79, 70, 229, 0.05);
          border-radius: var(--radius) var(--radius) 0 0;
        }
        
        .markdown-content {
          min-height: 300px;
        }
        
        .animated-scale-up {
          animation: scaleUp 0.4s ease-out forwards;
        }
        
        .animated-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.98); }
          to { opacity: 1; transform: scale(1); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
      `}</style>
    </div>
  );
};
