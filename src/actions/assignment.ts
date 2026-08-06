"use server";

import { prisma } from "@/lib/prisma";
import { openrouter } from "@/lib/openrouter";

// フォールバック用の課題データ
const fallbackAssignments: Record<string, { title: string; description: string }[]> = {
  "医療・ヘルスケア": [
    {
      title: "スマート院内処方・在庫管理システム",
      description: "本システムは、中規模総合病院における院内処方箋の受付、調剤、処方監査、お薬手帳連携、および医薬品のリアルタイム在庫管理を行うシステムです。処方ミス防止や薬剤師の業務負担軽減、期限切れ間近の薬剤アラートなどの要件があります。"
    },
    {
      title: "オンライン診療・電子カルテ連携プラットフォーム",
      description: "患者がスマホから予約・診察・決済を行い、医師がブラウザ上でビデオ診察とカルテ入力を行うシステムです。既存の電子カルテシステムとのセキュアなデータ連携、および医療情報の機密性確保が重要な課題です。"
    }
  ],
  "金融・保険": [
    {
      title: "個人向け資産運用ロボアドバイザー",
      description: "ユーザーの回答に基づいてポートフォリオを自動提案・定期リバランスするシステムです。APIによる市場データのリアルタイム取得、高頻度の取引注文処理の堅牢性、および顧客の資産情報を保護する高度なセキュリティが求められます。"
    }
  ],
  "不動産・建設": [
    {
      title: "建築資材スマート調達・物流同期システム",
      description: "建設現場の進捗状況に合わせて、必要な資材を適切なタイミングで発注・配送するための調整システムです。サプライヤー、配送業者、現場管理者間の情報同期と、天候や工程遅延に応じた自動調整機能が必要です。"
    }
  ],
  "物流・運輸": [
    {
      title: "ラストワンマイル配送ルート最適化システム",
      description: "宅配ドライバー向けに、その日の配送先リストとリアルタイムの交通状況、荷物のサイズ・時間指定を考慮した最適な配送順路を自動算出するシステムです。モバイル端末からの位置情報追跡と、配車管理者向けダッシュボードを必要とします。"
    }
  ],
  "小売・EC": [
    {
      title: "オムニチャネルOMO在庫統合プラットフォーム",
      description: "実店舗とECサイトの在庫データをリアルタイムで統合・同期するシステムです。ECでの注文・店頭受取、店舗在庫をEC配送に回す最適化、会員ポイントの一元管理、店舗スタッフ向けのタブレット端末用在庫検索アプリを含みます。"
    }
  ],
  "教育・EdTech": [
    {
      title: "アダプティブラーニング学習管理システム",
      description: "生徒の習熟度やテスト結果、学習履歴を分析し、最適な問題や教材をレコメンドするLMSです。教師用ダッシュボード（進捗分析・宿題生成）、生徒用学習画面（動画再生・クイズ回答）、管理者用アカウント管理機能を含みます。"
    }
  ],
  "飲食・フードサービス": [
    {
      title: "飲食店向けセルフオーダー＆スマートキッチンシステム",
      description: "テーブルのQRコードを読み取って注文するセルフオーダー画面と、厨房のディスプレイで調理ステータスを管理するキッチンシステムです。複数注文の優先度自動計算、レジシステムとの売上データ連携、ピーク時の高トラフィックへの耐性が求められます。"
    }
  ],
  "製造・メーカー": [
    {
      title: "IoT機器連携・工場設備予兆保全システム",
      description: "工場内の各製造設備に設置したセンサーから振動、温度、電流データをIoT連携で収集し、稼働率の可視化と故障予兆の自動検知を行うシステムです。異常検知時の即時アラート送信と、保守員へのメンテナンス作業指示書自動作成機能が求められます。"
    }
  ]
};

export const fetchRandomAssignment = async () => {
  let assignment = await prisma.assignment.findFirst();
  
  if (!assignment) {
    assignment = await prisma.assignment.create({
      data: {
        title: "書籍管理システムの設計",
        description: "本システムは、図書館などで書籍の貸出・返却・蔵書管理を行うシステムです。業務フロー、機能一覧表、ネットワーク構成図、テーブル定義、ER図、画面レイアウト、帳票レイアウト、機能設計書、データベースの物理設計書を作成してください。",
      }
    });
  }

  return assignment;
};

export const generateAssignmentByIndustry = async (industry: string) => {
  const modelsEnv = process.env.OPENROUTER_MODELS || "google/gemma-3-27b-it:free";
  const models = modelsEnv.split(",").map(m => m.trim()).filter(Boolean);
  const selectedModel = models[0] || "google/gemma-3-27b-it:free";

  let title = "";
  let description = "";

  try {
    const systemPrompt = "あなたは上流工程（要件定義・設計）の課題を作成する専門家です。毎回ランダムでユニークな業務課題を生成してください。";
    const userPrompt = `「${industry}」業界において、新規導入または刷新が想定されるシステム開発の課題（お題）を1件、新しく創作してください。
実務研修で使えるような、具体的で考えがいのある設定にしてください。
回答は必ず以下のJSON形式のみとし、マークダウンのコードブロックなどで囲まずに生テキストで返してください。

{
  "title": "課題のタイトル（例: ○○向け○○管理システム）",
  "description": "システム化の背景、解決したい具体的な課題、主な対象業務プロセス、およびシステムに求められる要件（機能的・非機能的な考慮点）の記述。"
}
`;

    const completion = await openrouter.chat.completions.create({
      model: selectedModel,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ],
      temperature: 0.8, // ランダム性を高めるためにtemperatureを上げる
    });

    const responseText = completion.choices[0]?.message?.content ?? "";
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);

    if (jsonMatch) {
      const parsed = JSON.parse(jsonMatch[0]);
      title = parsed.title;
      description = parsed.description;
    } else {
      throw new Error("JSON形式のパースに失敗しました。");
    }
  } catch (error) {
    console.error("Failed to generate assignment using AI, fallback to template:", error);
    // フォールバック
    const list = fallbackAssignments[industry] || fallbackAssignments["小売・EC"];
    const fallback = list[Math.floor(Math.random() * list.length)];
    title = fallback.title;
    description = fallback.description;
  }

  const assignment = await prisma.assignment.create({
    data: {
      title,
      description,
    }
  });

  return assignment;
};
