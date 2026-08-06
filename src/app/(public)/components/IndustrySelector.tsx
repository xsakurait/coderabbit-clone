"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { generateAssignmentByIndustry } from "@/actions/assignment";

const industries = [
  "医療・ヘルスケア",
  "金融・保険",
  "不動産・建設",
  "物流・運輸",
  "小売・EC",
  "教育・EdTech",
  "飲食・フードサービス",
  "製造・メーカー"
];

export const IndustrySelector = () => {
  const router = useRouter();
  const [selectedIndustry, setSelectedIndustry] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [generatedAssignment, setGeneratedAssignment] = useState<{
    id: string;
    title: string;
    description: string;
  } | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIndustry) return;

    setIsLoading(true);
    try {
      const assignment = await generateAssignmentByIndustry(selectedIndustry);
      setGeneratedAssignment(assignment);
    } catch (error) {
      console.error(error);
      alert("お題の生成に失敗しました。");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStartDesign = () => {
    if (generatedAssignment) {
      router.push(`/submit/${generatedAssignment.id}`);
    }
  };

  return (
    <div className="card-container">
      <div className="card animated-fade-in" style={{ padding: "2.5rem" }}>
        <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "1.5rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "0.5rem" }}>
          1. 業界を選択してください
        </h2>
        
        <form onSubmit={handleGenerate}>
          <div className="form-group">
            <select
              value={selectedIndustry}
              onChange={(e) => setSelectedIndustry(e.target.value)}
              className="select-field"
              disabled={isLoading}
              style={{
                width: "100%",
                padding: "1rem",
                borderRadius: "var(--radius)",
                border: "2px solid var(--border-color)",
                backgroundColor: "var(--bg-color)",
                color: "var(--text-color)",
                fontSize: "1rem",
                fontWeight: "600",
                cursor: "pointer",
                transition: "all 0.3s ease",
                outline: "none"
              }}
            >
              <option value="">-- 業界を選択 --</option>
              {industries.map((ind) => (
                <option key={ind} value={ind}>
                  {ind}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={!selectedIndustry || isLoading}
            style={{
              width: "100%",
              padding: "1rem",
              fontSize: "1.1rem",
              borderRadius: "var(--radius)",
              background: "linear-gradient(135deg, var(--primary-color) 0%, #8b5cf6 100%)",
              border: "none",
              color: "#fff",
              fontWeight: "700",
              boxShadow: "0 4px 15px rgba(79, 70, 229, 0.3)",
              transition: "all 0.3s ease"
            }}
          >
            {isLoading ? "AIがお題を生成中..." : "業界に関連するお題を生成する"}
          </button>
        </form>
      </div>

      {isLoading && (
        <div className="card skeleton-card" style={{ padding: "2.5rem", marginTop: "2rem" }}>
          <div className="skeleton-line" style={{ width: "60%", height: "24px", marginBottom: "1.5rem" }}></div>
          <div className="skeleton-line" style={{ width: "100%", height: "80px", marginBottom: "1.5rem" }}></div>
          <div className="skeleton-line" style={{ width: "30%", height: "40px", margin: "0 auto" }}></div>
        </div>
      )}

      {generatedAssignment && !isLoading && (
        <div className="card result-card animated-slide-up" style={{ padding: "2.5rem", marginTop: "2rem", borderColor: "var(--success-color)", borderWidth: "2px" }}>
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700", marginBottom: "1rem", color: "var(--primary-color)" }}>
            2. AIが提案するシステム開発お題
          </h2>
          <div style={{ backgroundColor: "rgba(79, 70, 229, 0.05)", padding: "1.5rem", borderRadius: "var(--radius)", marginBottom: "2rem", border: "1px solid var(--border-color)" }}>
            <h3 style={{ fontSize: "1.25rem", fontWeight: "700", marginBottom: "0.75rem", color: "var(--text-color)" }}>
              {generatedAssignment.title}
            </h3>
            <p style={{ fontSize: "0.95rem", color: "var(--text-light)", whiteSpace: "pre-wrap", lineHeight: "1.7" }}>
              {generatedAssignment.description}
            </p>
          </div>

          <div style={{ textAlign: "center" }}>
            <button
              onClick={handleStartDesign}
              className="btn"
              style={{
                padding: "1rem 2.5rem",
                fontSize: "1.1rem",
                fontWeight: "700",
                backgroundColor: "var(--success-color)",
                color: "#fff",
                borderRadius: "var(--radius)",
                boxShadow: "0 4px 15px rgba(16, 185, 129, 0.3)",
                border: "none",
                transition: "all 0.3s ease"
              }}
            >
              このお題で設計成果物を書く
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        .card-container {
          max-width: 800px;
          margin: 0 auto;
        }
        .animated-fade-in {
          animation: fadeIn 0.5s ease-out forwards;
        }
        .animated-slide-up {
          animation: slideUp 0.5s ease-out forwards;
        }
        .skeleton-card {
          background-color: var(--card-bg);
          border: 1px dashed var(--border-color);
        }
        .skeleton-line {
          background: linear-gradient(90deg, var(--border-color) 25%, var(--bg-color) 50%, var(--border-color) 75%);
          background-size: 200% 100%;
          animation: loading 1.5s infinite;
          border-radius: var(--radius);
        }
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes slideUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes loading {
          0% { background-position: 200% 0; }
          100% { background-position: -200% 0; }
        }
      `}</style>
    </div>
  );
};
