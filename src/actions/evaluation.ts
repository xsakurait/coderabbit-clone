"use server";

import { prisma } from "@/lib/prisma";
import { openrouter } from "@/lib/openrouter";

export type SubmissionData = {
  // 既存のフィールド (deprecated)
  businessFlow?: string;
  functionList?: string;
  networkDiagram?: string;
  tableDefinition?: string;
  erDiagram?: string;
  screenLayout?: string;
  reportLayout?: string;
  functionalDesign?: string;
  dbPhysicalDesign?: string;
  
  // 要件定義
  systemOverviewRd: string;
  conceptualEr: string;
  screenTransitionRd: string;
  screenListRd: string;
  externalSystem: string;
  batchListRd: string;
  batchFlow: string;

  // 基本設計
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

  // 詳細設計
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

const buildPrompt = (data: SubmissionData) => {
  const content = Object.entries(data)
    .filter(([_, value]) => value && value.trim() !== "")
    .map(([key, value]) => `### ${key}\n${value}`)
    .join("\n\n");

  return `
あなたはシステム設計の専門家です。以下の上流工程の設計成果物を評価してください。

## 提出された設計成果物

${content}

## 評価指示
以下のJSON形式で回答してください。他のテキストは含めないでください。
フィードバック（feedback）および模範解答（modelAnswer）はMarkdown形式で記述してください。
特に「ネットワーク構成図」「ER図」「業務フロー」などの図解が可能な項目については、積極的にMermaid記法を用いたコードブロック（\`\`\`mermaid）を含めて模範解答を作成してください。

{
  "score": <0〜100の整数>,
  "feedback": "<具体的な改善点やフィードバック（Markdown形式）>",
  "modelAnswer": "<各項目の模範解答や改善例（Markdown形式。Mermaidの図解を積極的に含めること）>"
}
`;
};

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
      score = 70;
      feedback = responseText;
      modelAnswer = "（AI応答のパースに失敗しました。上記フィードバックを参照してください）";
    }
  } catch (error) {
    console.error("OpenRouter API error (using mock fallback evaluation):", error);
    score = 65;
    feedback = `## AI 評価フィードバック（フォールバック）

### 総合評価
提出された設計成果物についてフォールバック評価を実施しました。
AI評価サービスへの接続に問題が発生したため、テンプレート評価を返しています。

### 良い点
- 各工程（要件定義・基本設計・詳細設計）の成果物が提出されています。
- テンプレートに沿って構造的に記述されています。

### 改善推奨点
- **業務フローの詳細化**: 例外フロー（エラー時、タイムアウト時）の記述を追加してください。
- **非機能要件の明記**: 可用性・性能・セキュリティについて具体的な数値目標を設定してください。
- **テーブル定義の正規化**: 第三正規形まで正規化されているか確認してください。
- **画面遷移図の追加**: 画面レイアウトに加え、画面間の遷移フローを図示してください。`;

    modelAnswer = `## 模範解答（フォールバック）

### 1. 業務フロー例
\`\`\`mermaid
flowchart TD
    A[ユーザーアクセス] --> B{認証済み?}
    B -->|Yes| C[ダッシュボード表示]
    B -->|No| D[ログイン画面]
    D --> E[認証処理]
    E -->|成功| C
    E -->|失敗| F[エラー表示]
    C --> G[業務操作]
    G --> H[データ登録/更新]
    H --> I[完了通知]
\`\`\`

### 2. ER図例
\`\`\`mermaid
erDiagram
    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    PRODUCTS ||--o{ ORDER_ITEMS : includes
    USERS {
        string id PK
        string name
        string email
        datetime created_at
    }
    ORDERS {
        string id PK
        string user_id FK
        datetime order_date
        string status
    }
\`\`\`

### 3. テーブル定義例

| カラム名 | データ型 | 制約 | 説明 |
|---------|---------|------|------|
| id | VARCHAR(36) | PK | UUID |
| name | VARCHAR(100) | NOT NULL | ユーザー名 |
| email | VARCHAR(255) | UNIQUE, NOT NULL | メールアドレス |
| created_at | TIMESTAMP | DEFAULT NOW() | 作成日時 |

> **注意**: この評価はAI評価サービスのフォールバック結果です。APIキーを確認し、再度提出してください。`;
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
