import React from "react";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { getAvailableModels } from "@/actions/evaluation";
import { SubmissionProvider } from "../../providers/SubmissionProvider";
import { SubmissionForm } from "./components/SubmissionForm";

type SubmitPageProps = {
  params: Promise<{ assignmentId: string }>;
};

const SubmitPage = async ({ params }: SubmitPageProps) => {
  const resolvedParams = await params;
  const assignmentId = resolvedParams.assignmentId;

  // DBから課題データを取得 (Server Componentでの直接取得)
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId }
  });

  if (!assignment) {
    notFound();
  }

  // 利用可能なAI評価モデル一覧を取得
  const models = await getAvailableModels();

  return (
    <SubmissionProvider>
      <div className="container">
        {/* 課題の詳細表示 */}
        <div className="card assignment-detail-card" style={{ borderLeft: "6px solid var(--primary-color)" }}>
          <span className="badge" style={{ marginBottom: "1rem" }}>
            現在の課題
          </span>
          <h1 className="page-title" style={{ fontSize: "2rem", marginBottom: "1rem" }}>
            {assignment.title}
          </h1>
          <div style={{ backgroundColor: "var(--bg-color)", padding: "1.25rem", borderRadius: "var(--radius)", whiteSpace: "pre-wrap", fontSize: "0.95rem", color: "var(--text-light)", lineHeight: "1.7" }}>
            {assignment.description}
          </div>
        </div>

        {/* 提出フォーム */}
        <div className="card form-card">
          <h2 style={{ fontSize: "1.5rem", fontWeight: "800", marginBottom: "1.5rem", borderBottom: "2px solid var(--border-color)", paddingBottom: "0.5rem" }}>
            成果物設計書の記入テンプレート
          </h2>
          <p style={{ color: "var(--text-light)", marginBottom: "2rem", fontSize: "0.95rem" }}>
            各設計フェーズのタブをクリックし、対応する設計成果物を入力してください。
          </p>

          <SubmissionForm
            assignmentId={assignment.id}
            models={models}
            assignmentTitle={assignment.title}
          />
        </div>
      </div>
    </SubmissionProvider>
  );
};

export default SubmitPage;
