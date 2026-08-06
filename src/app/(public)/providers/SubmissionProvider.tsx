"use client";

import React, { createContext, useContext, useState } from "react";

export type SubmissionFormData = {
  // --- 要件定義 (Requirement) ---
  systemOverviewRd: string;
  conceptualEr: string;
  businessFlow: string;
  screenTransitionRd: string;
  screenListRd: string;
  externalSystem: string;
  batchListRd: string;
  batchFlow: string;

  // --- 基本設計 (Basic) ---
  systemOverviewBd: string;
  networkOverview: string;
  softwareOverview: string;
  hardwareOverview: string;
  logicalEr: string;
  screenListBd: string;
  screenTransitionBd: string;
  individualScreenDesign: string;
  crudDiagram: string;
  ipoBasic: string;
  apiBasic: string;
  externalIfBasic: string;
  batchListBd: string;
  batchDefinition: string;
  batchIpoBasic: string;

  // --- 詳細設計 (Detailed) ---
  physicalEr: string;
  sqlList: string;
  indexDistribution: string;
  moduleStructure: string;
  classDiagram: string;
  sequenceDiagram: string;
  activityDiagram: string;
  ipoDetailed: string;
  apiDetailed: string;
  externalIfDetailed: string;
  batchListDd: string;
  batchIpoDetailed: string;
  batchSequence: string;
};

export type EvaluationResult = {
  success: boolean;
  score: number;
  feedback: string;
  modelAnswer: string;
} | null;

type SubmissionContextType = {
  formData: SubmissionFormData;
  updateFormField: (name: keyof SubmissionFormData, value: string) => void;
  isSubmitting: boolean;
  setIsSubmitting: (submitting: boolean) => void;
  evaluationResult: EvaluationResult;
  setEvaluationResult: (result: EvaluationResult) => void;
  selectedModel: string;
  setSelectedModel: (model: string) => void;
  resetForm: () => void;
};

const defaultFormData: SubmissionFormData = {
  // --- 要件定義 (Requirement) ---
  // GUI図エディタ項目は空文字（描画内容がPlantUMLとして入る）
  systemOverviewRd: "",
  conceptualEr: "【要件定義】概念ER図:\n- エンティティ:",
  businessFlow: "",
  screenTransitionRd: "",
  screenListRd: "【要件定義】画面一覧:\n- 画面ID | 画面名",
  externalSystem: "",
  batchListRd: "【要件定義】バッチ一覧:\n- バッチID | バッチ名",
  batchFlow: "",

  // --- 基本設計 (Basic) ---
  systemOverviewBd: "",
  networkOverview: "",
  softwareOverview: "",
  hardwareOverview: "",
  logicalEr: "【基本設計】論理ER図:\n- テーブル | PK | FK",
  screenListBd: "【基本設計】画面一覧:\n- 画面ID | 画面名 | 目的",
  screenTransitionBd: "",
  individualScreenDesign: "【基本設計】個別画面設計:\n- 画面レイアウト:",
  crudDiagram: "【基本設計】CRUD図:\n- 機能 | テーブル | CRUD",
  ipoBasic: "【基本設計】IPO仕様書(基本):\n- 入力 | 処理 | 出力",
  apiBasic: "【基本設計】API設計書(基本):\n- エンドポイント | メソッド | 用途",
  externalIfBasic: "【基本設計】外部IF定義書(基本):\n- インターフェース名:",
  batchListBd: "【基本設計】バッチ処理一覧:\n- バッチ名 | スケジュール",
  batchDefinition: "【基本設計】バッチ処理定義:\n- 処理内容:",
  batchIpoBasic: "【基本設計】バッチIPO(基本):\n- 入力 | 処理 | 出力",

  // --- 詳細設計 (Detailed) ---
  physicalEr: "【詳細設計】物理ER図:\n- カラム | データ型 | 制約",
  sqlList: "【詳細設計】SQL一覧:\n- SQL ID | クエリ概要",
  indexDistribution: "【詳細設計】インデックス振り分け:\n- テーブル | インデックス列",
  moduleStructure: "",
  classDiagram: "",
  sequenceDiagram: "",
  activityDiagram: "",
  ipoDetailed: "【詳細設計】IPO仕様書(詳細):\n- 物理名レベルの入出力:",
  apiDetailed: "【詳細設計】API設計書(詳細):\n- パラメータ | ステータスコード | レスポンス形式",
  externalIfDetailed: "【詳細設計】外部IF定義書(詳細):\n- データレイアウト | 接続方式",
  batchListDd: "【詳細設計】バッチ一覧:\n- バッチ詳細:",
  batchIpoDetailed: "【詳細設計】バッチIPO(詳細):\n- テーブル/ファイル入出力:",
  batchSequence: "",
};

const SubmissionContext = createContext<SubmissionContextType | undefined>(undefined);

export const SubmissionProvider = ({ children }: { children: React.ReactNode }) => {
  const [formData, setFormData] = useState<SubmissionFormData>(defaultFormData);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [evaluationResult, setEvaluationResult] = useState<EvaluationResult>(null);
  const [selectedModel, setSelectedModel] = useState<string>("random");

  const updateFormField = (name: keyof SubmissionFormData, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const resetForm = () => {
    setFormData(defaultFormData);
    setEvaluationResult(null);
    setSelectedModel("random");
  };

  return (
    <SubmissionContext.Provider
      value={{
        formData,
        updateFormField,
        isSubmitting,
        setIsSubmitting,
        evaluationResult,
        setEvaluationResult,
        selectedModel,
        setSelectedModel,
        resetForm,
      }}
    >
      {children}
    </SubmissionContext.Provider>
  );
};

export const useSubmission = () => {
  const context = useContext(SubmissionContext);
  if (!context) {
    throw new Error("useSubmission must be used within a SubmissionProvider");
  }
  return context;
};
