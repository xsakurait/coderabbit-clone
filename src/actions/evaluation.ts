"use server";

import { prisma } from "@/lib/prisma";
import { openrouter } from "@/lib/openrouter";

export type SubmissionData = {
  businessFlow: string;
  functionList: string;
  networkDiagram: string;
  tableDefinition: string;
  erDiagram: string;
  screenLayout: string;
  reportLayout: string;
  functionalDesign: string;
  dbPhysicalDesign: string;
};

const buildPrompt = (data: SubmissionData) => `
あなたはシステム設計の専門家です。以下の上流工程の設計成果物を評価してください。

## 提出された設計成果物

### 業務フロー
${data.businessFlow}

### 機能一覧表
${data.functionList}

### ネットワーク構成図
${data.networkDiagram}

### テーブル定義
${data.tableDefinition}

### ER図
${data.erDiagram}

### 画面レイアウト
${data.screenLayout}

### 帳票レイアウト
${data.reportLayout}

### 機能設計書
${data.functionalDesign}

### データベース物理設計書
${data.dbPhysicalDesign}

## 評価指示
以下のJSON形式で回答してください。他のテキストは含めないでください。

{
  "score": <0〜100の整数>,
  "feedback": "<具体的な改善点やフィードバック（日本語）>",
  "modelAnswer": "<各項目の模範解答（日本語）>"
}
`;

export const getAvailableModels = async () => {
  const modelsEnv = process.env.OPENROUTER_MODELS || "google/gemma-3-27b-it:free";
  return modelsEnv.split(",").map(m => m.trim()).filter(Boolean);
};

export const submitAndEvaluate = async (assignmentId: string, data: SubmissionData, modelSelection: string = "random") => {
  // DBに提出物を保存
  const submission = await prisma.submission.create({
    data: {
      assignmentId,
      ...data,
    },
  });

  let score: number;
  let feedback: string;
  let modelAnswer: string;

  try {
    const models = await getAvailableModels();
    
    let selectedModel = modelSelection;
    if (modelSelection === "random" || !models.includes(modelSelection)) {
      // ランダム指定、または不正なモデル指定の場合はランダム選択
      selectedModel = models[Math.floor(Math.random() * models.length)];
    }

    console.log(`Using model: ${selectedModel}`);

    const completion = await openrouter.chat.completions.create({
      model: selectedModel,
      messages: [
        {
          role: "system",
          content: "あなたはシステム設計のレビュー専門家です。提出された上流工程の設計成果物を厳密に評価し、必ず指定されたJSON形式で回答してください。",
        },
        {
          role: "user",
          content: buildPrompt(data),
        },
      ],
      temperature: 0.3,
    });

    const responseText = completion.choices[0]?.message?.content ?? "";

    // JSONをパース
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      score = Math.min(100, Math.max(0, Number(parsed.score) || 60));
      feedback = parsed.feedback || "評価を取得できませんでした。";
      modelAnswer = parsed.modelAnswer || "模範解答を取得できませんでした。";
    } else {
      // JSONパースに失敗した場合はレスポンス全体をフィードバックとして使用
      score = 70;
      feedback = responseText;
      modelAnswer = "（AI応答のパースに失敗しました。上記フィードバックを参照してください）";
    }
  } catch (error) {
    console.error("OpenRouter API error:", error);
    // APIエラー時のフォールバック
    score = 0;
    feedback = "AI評価サービスに接続できませんでした。APIキーを確認してください。";
    modelAnswer = "評価サービスエラーのため模範解答を表示できません。";
  }

  const evaluation = await prisma.evaluation.create({
    data: {
      submissionId: submission.id,
      score,
      feedback,
      modelAnswer,
    },
  });

  return {
    success: true,
    evaluationId: evaluation.id,
    score,
    feedback,
    modelAnswer,
  };
};
