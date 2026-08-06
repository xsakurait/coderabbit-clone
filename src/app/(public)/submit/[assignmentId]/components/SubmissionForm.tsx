"use client";

import React, { useState, useCallback, useMemo } from "react";
import { useSubmission } from "../../../providers/SubmissionProvider";
import { submitAndEvaluate } from "@/actions/evaluation";
import { ReviewSummary } from "./ReviewSummary";
import { FlowEditorProvider } from "./FlowEditorContext";
import { FlowCanvas } from "./FlowCanvas";
import { FieldHintBar } from "./FieldHintBar";
import type { DiagramType, FlowEditorState } from "../types/flow";
import type { SubmissionFormData } from "../../../providers/SubmissionProvider";
import {
  FIELD_HINTS,
  buildHintContext,
  resolveSampleText,
  type HintContext,
} from "../hints/fieldHints";

type SubmissionFormProps = {
  assignmentId: string;
  models: string[];
  assignmentTitle: string;
};

type TabType = "requirement" | "basic" | "detailed";

type DiagramFieldProps = {
  fieldKey: keyof SubmissionFormData;
  label: string;
  diagramType: DiagramType;
  onChange: (plantUml: string) => void;
  hintCtx: HintContext;
  operationHint?: string;
};

const DiagramField = ({
  fieldKey,
  label,
  diagramType,
  onChange,
  hintCtx,
  operationHint = "ツールバーからノードを追加し、ドラッグで配置。Shift+ドラッグで接続できます。",
}: DiagramFieldProps) => {
  const def = FIELD_HINTS[fieldKey];
  const [hintOpen, setHintOpen] = useState(false);
  const [flowState, setFlowState] = useState<FlowEditorState | undefined>(undefined);
  const [canvasKey, setCanvasKey] = useState(0);

  const applyBigHint = () => {
    if (!def?.sampleFlow) return;
    setFlowState(def.sampleFlow(hintCtx));
    setCanvasKey((k) => k + 1);
  };

  return (
    <div className="form-group" style={{ gridColumn: "1 / -1" }}>
      <label className="form-label">{label}</label>
      {def && (
        <FieldHintBar
          requirement={def.requirement}
          hintOpen={hintOpen}
          onShowHint={() => setHintOpen(true)}
          onApplyBigHint={applyBigHint}
          hasBigHint={Boolean(def.sampleFlow)}
        />
      )}
      <p style={{ fontSize: "0.82rem", color: "var(--text-light)", marginBottom: "0.75rem" }}>
        {operationHint}
      </p>
      <FlowEditorProvider key={canvasKey} diagramType={diagramType} initialFlowState={flowState}>
        <FlowCanvas onChange={onChange} />
      </FlowEditorProvider>
    </div>
  );
};

type TextFieldProps = {
  fieldKey: keyof SubmissionFormData;
  label: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => void;
  onApplySample: (text: string) => void;
  hintCtx: HintContext;
  fullWidth?: boolean;
};

const TextField = ({
  fieldKey,
  label,
  value,
  onChange,
  onApplySample,
  hintCtx,
  fullWidth,
}: TextFieldProps) => {
  const def = FIELD_HINTS[fieldKey];
  const [hintOpen, setHintOpen] = useState(false);
  const sample = def ? resolveSampleText(def, hintCtx) : undefined;

  return (
    <div className="form-group" style={fullWidth ? { gridColumn: "1 / -1" } : undefined}>
      <label className="form-label">{label}</label>
      {def && (
        <FieldHintBar
          requirement={def.requirement}
          hintOpen={hintOpen}
          onShowHint={() => setHintOpen(true)}
          onApplyBigHint={() => sample && onApplySample(sample)}
          hasBigHint={Boolean(sample)}
        />
      )}
      <textarea name={fieldKey} value={value} onChange={onChange} className="form-textarea" />
    </div>
  );
};

export const SubmissionForm = ({
  assignmentId,
  models,
  assignmentTitle,
}: SubmissionFormProps) => {
  const {
    formData,
    updateFormField,
    isSubmitting,
    setIsSubmitting,
    evaluationResult,
    setEvaluationResult,
    selectedModel,
    setSelectedModel,
  } = useSubmission();

  const [activeTab, setActiveTab] = useState<TabType>("requirement");
  const hintCtx = useMemo(() => buildHintContext(assignmentTitle), [assignmentTitle]);

  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updateFormField(name as keyof SubmissionFormData, value);
  };

  const makeFlowChangeHandler = useCallback(
    (fieldName: keyof SubmissionFormData) => (plantUml: string) => {
      updateFormField(fieldName, plantUml);
    },
    [updateFormField]
  );

  const applyTextSample = useCallback(
    (fieldKey: keyof SubmissionFormData) => (text: string) => {
      updateFormField(fieldKey, text);
    },
    [updateFormField]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await submitAndEvaluate(assignmentId, formData, selectedModel);
      if (result.success) {
        setEvaluationResult({
          success: result.success,
          score: result.score ?? 0,
          feedback: result.feedback ?? "",
          modelAnswer: result.modelAnswer ?? "",
        });
      } else {
        alert("評価に失敗しました。もう一度お試しください。");
      }
    } catch (error) {
      console.error(error);
      alert("評価中にエラーが発生しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (evaluationResult) {
    return <ReviewSummary />;
  }

  return (
    <form onSubmit={handleSubmit} className="submission-form">
      <div className="model-selector-card">
        <label className="form-label" style={{ color: "var(--primary-color)" }}>
          AI 評価エンジン
        </label>
        <select
          value={selectedModel}
          onChange={(e) => setSelectedModel(e.target.value)}
          className="select-field"
        >
          <option value="random">自動選択 (ランダムに最適なモデルを使用)</option>
          {models.map((model) => (
            <option key={model} value={model}>
              {model}
            </option>
          ))}
        </select>
        <p style={{ fontSize: "0.8rem", color: "var(--text-light)", marginTop: "0.5rem" }}>
          ※ 各項目の「ヒント」で要求内容を確認し、必要なら「特大ヒント」で記入例を入れられます。
        </p>
      </div>

      <div className="tabs-container">
        <button
          type="button"
          onClick={() => setActiveTab("requirement")}
          className={`tab-btn ${activeTab === "requirement" ? "active" : ""}`}
        >
          要件定義 (Requirement)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("basic")}
          className={`tab-btn ${activeTab === "basic" ? "active" : ""}`}
        >
          基本設計 (Basic)
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("detailed")}
          className={`tab-btn ${activeTab === "detailed" ? "active" : ""}`}
        >
          詳細設計 (Detailed)
        </button>
      </div>

      <div className="tab-content">
        {/* 要件定義 */}
        <div
          style={{ display: activeTab === "requirement" ? "block" : "none" }}
          className="animated-fade-in"
        >
          <h3 className="section-title">要件定義工程の成果物</h3>
          <p className="section-desc">システムが「何のために、何をするか」を明確に定義します。</p>

          <div className="form-grid">
            <DiagramField
              fieldKey="systemOverviewRd"
              label="システム概要図 (systemOverviewRd)"
              diagramType="component"
              onChange={makeFlowChangeHandler("systemOverviewRd")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="conceptualEr"
              label="概念ER図 (conceptualEr)"
              value={formData.conceptualEr}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("conceptualEr")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="businessFlow"
              label="業務フロー (businessFlow)"
              diagramType="activity"
              onChange={makeFlowChangeHandler("businessFlow")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="screenTransitionRd"
              label="画面遷移図 (screenTransitionRd)"
              diagramType="state"
              onChange={makeFlowChangeHandler("screenTransitionRd")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="screenListRd"
              label="画面一覧 (screenListRd)"
              value={formData.screenListRd}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("screenListRd")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="externalSystem"
              label="外部システム関連図 (externalSystem)"
              diagramType="component"
              onChange={makeFlowChangeHandler("externalSystem")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="batchListRd"
              label="バッチ一覧 (batchListRd)"
              value={formData.batchListRd}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchListRd")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="batchFlow"
              label="バッチ処理フロー (batchFlow)"
              diagramType="activity"
              onChange={makeFlowChangeHandler("batchFlow")}
              hintCtx={hintCtx}
            />
          </div>
        </div>

        {/* 基本設計 */}
        <div
          style={{ display: activeTab === "basic" ? "block" : "none" }}
          className="animated-fade-in"
        >
          <h3 className="section-title">基本設計工程の成果物</h3>
          <p className="section-desc">
            システムの基本構成や外部とのインタフェース、データ構造を定義します。
          </p>

          <div className="form-grid">
            <DiagramField
              fieldKey="systemOverviewBd"
              label="システム概要図 (systemOverviewBd)"
              diagramType="component"
              onChange={makeFlowChangeHandler("systemOverviewBd")}
              hintCtx={hintCtx}
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="networkOverview"
              label="ネットワーク概要図 (networkOverview)"
              diagramType="component"
              onChange={makeFlowChangeHandler("networkOverview")}
              hintCtx={hintCtx}
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="softwareOverview"
              label="ソフトウェア全体図 (softwareOverview)"
              diagramType="component"
              onChange={makeFlowChangeHandler("softwareOverview")}
              hintCtx={hintCtx}
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="hardwareOverview"
              label="ハードウェア全体図 (hardwareOverview)"
              diagramType="component"
              onChange={makeFlowChangeHandler("hardwareOverview")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="logicalEr"
              label="論理ER図 (logicalEr)"
              value={formData.logicalEr}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("logicalEr")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="crudDiagram"
              label="CRUD図 (crudDiagram)"
              value={formData.crudDiagram}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("crudDiagram")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="screenListBd"
              label="画面一覧 (screenListBd)"
              value={formData.screenListBd}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("screenListBd")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="screenTransitionBd"
              label="画面遷移図 (screenTransitionBd)"
              diagramType="state"
              onChange={makeFlowChangeHandler("screenTransitionBd")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="individualScreenDesign"
              label="個別画面設計 (individualScreenDesign)"
              value={formData.individualScreenDesign}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("individualScreenDesign")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="ipoBasic"
              label="IPO仕様書(基本) (ipoBasic)"
              value={formData.ipoBasic}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("ipoBasic")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="apiBasic"
              label="API設計書(基本) (apiBasic)"
              value={formData.apiBasic}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("apiBasic")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="externalIfBasic"
              label="外部IF定義書(基本) (externalIfBasic)"
              value={formData.externalIfBasic}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("externalIfBasic")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="batchListBd"
              label="バッチ処理一覧 (batchListBd)"
              value={formData.batchListBd}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchListBd")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="batchDefinition"
              label="バッチ処理定義 (batchDefinition)"
              value={formData.batchDefinition}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchDefinition")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="batchIpoBasic"
              label="バッチIPO(基本) (batchIpoBasic)"
              value={formData.batchIpoBasic}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchIpoBasic")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>
        </div>

        {/* 詳細設計 */}
        <div
          style={{ display: activeTab === "detailed" ? "block" : "none" }}
          className="animated-fade-in"
        >
          <h3 className="section-title">詳細設計工程の成果物</h3>
          <p className="section-desc">
            プログラム実装や具体的なDB設計に直結する技術仕様を定義します。
          </p>

          <div className="form-grid">
            <TextField
              fieldKey="physicalEr"
              label="物理ER図 (physicalEr)"
              value={formData.physicalEr}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("physicalEr")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="sqlList"
              label="SQL一覧 (sqlList)"
              value={formData.sqlList}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("sqlList")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="indexDistribution"
              label="インデックス振り分け (indexDistribution)"
              value={formData.indexDistribution}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("indexDistribution")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="moduleStructure"
              label="モジュール構造図 (moduleStructure)"
              diagramType="component"
              onChange={makeFlowChangeHandler("moduleStructure")}
              hintCtx={hintCtx}
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="classDiagram"
              label="クラス図 (classDiagram)"
              diagramType="component"
              onChange={makeFlowChangeHandler("classDiagram")}
              hintCtx={hintCtx}
              operationHint="クラス名をノードとして配置し、依存関係を矢印で接続してください。"
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="sequenceDiagram"
              label="シーケンス図 (sequenceDiagram)"
              diagramType="activity"
              onChange={makeFlowChangeHandler("sequenceDiagram")}
              hintCtx={hintCtx}
              operationHint="呼び出し順をノードの流れで表現してください。"
            />
          </div>
          <div className="form-grid">
            <DiagramField
              fieldKey="activityDiagram"
              label="アクティビティ図 (activityDiagram)"
              diagramType="activity"
              onChange={makeFlowChangeHandler("activityDiagram")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="ipoDetailed"
              label="IPO仕様書(詳細) (ipoDetailed)"
              value={formData.ipoDetailed}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("ipoDetailed")}
              hintCtx={hintCtx}
              fullWidth
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="apiDetailed"
              label="API設計書(詳細) (apiDetailed)"
              value={formData.apiDetailed}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("apiDetailed")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="externalIfDetailed"
              label="外部IF定義書(詳細) (externalIfDetailed)"
              value={formData.externalIfDetailed}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("externalIfDetailed")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <TextField
              fieldKey="batchListDd"
              label="バッチ一覧 (batchListDd)"
              value={formData.batchListDd}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchListDd")}
              hintCtx={hintCtx}
            />
            <TextField
              fieldKey="batchIpoDetailed"
              label="バッチIPO(詳細) (batchIpoDetailed)"
              value={formData.batchIpoDetailed}
              onChange={handleTextareaChange}
              onApplySample={applyTextSample("batchIpoDetailed")}
              hintCtx={hintCtx}
            />
          </div>

          <div className="form-grid">
            <DiagramField
              fieldKey="batchSequence"
              label="バッチシーケンス (batchSequence)"
              diagramType="activity"
              onChange={makeFlowChangeHandler("batchSequence")}
              hintCtx={hintCtx}
            />
          </div>
        </div>
      </div>

      <div className="submit-section">
        <button type="submit" className="btn btn-submit" disabled={isSubmitting}>
          {isSubmitting
            ? "AIが設計成果物を審査中..."
            : "設計成果物を提出してAI判定をリクエスト"}
        </button>
      </div>

      <style jsx>{`
        .submission-form {
          margin-top: 1.5rem;
        }
        .model-selector-card {
          background-color: var(--bg-color);
          padding: 1.5rem;
          border-radius: var(--radius);
          border: 1px solid var(--border-color);
          margin-bottom: 2rem;
        }
        .select-field {
          width: 100%;
          padding: 0.75rem;
          border-radius: var(--radius);
          border: 1px solid var(--border-color);
          background-color: var(--card-bg);
          color: var(--text-color);
          font-weight: 600;
          font-size: 0.95rem;
          outline: none;
          margin-top: 0.5rem;
        }
        .tabs-container {
          display: flex;
          border-bottom: 2px solid var(--border-color);
          margin-bottom: 2rem;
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
        .section-title {
          font-size: 1.25rem;
          font-weight: 700;
          margin-bottom: 0.5rem;
        }
        .section-desc {
          font-size: 0.9rem;
          color: var(--text-light);
          margin-bottom: 1.5rem;
        }
        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 1.5rem;
          margin-bottom: 1.5rem;
        }
        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
          }
        }
        .submit-section {
          text-align: center;
          margin-top: 3rem;
          border-top: 1px solid var(--border-color);
          padding-top: 2rem;
        }
        .btn-submit {
          padding: 1.25rem 3rem;
          font-size: 1.25rem;
          font-weight: 700;
          background: linear-gradient(135deg, var(--primary-color) 0%, #8b5cf6 100%);
          color: white;
          box-shadow: 0 4px 20px rgba(79, 70, 229, 0.4);
          border: none;
          border-radius: var(--radius);
        }
        .btn-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 6px 25px rgba(79, 70, 229, 0.5);
        }
        .animated-fade-in {
          animation: fadeIn 0.4s ease-out forwards;
        }
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </form>
  );
};
