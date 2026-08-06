import type { DiagramType, FlowEditorState } from "../types/flow";
import type { SubmissionFormData } from "../../../providers/SubmissionProvider";

export type FieldHintDef = {
  /** 通常ヒント: この項目で何が求められているか */
  requirement: string;
  /** 特大ヒント: 一覧・テキスト系の埋め込み例 */
  sampleText?: string | ((ctx: HintContext) => string);
  /** 特大ヒント: GUI系の埋め込み図（エンティティ付き） */
  sampleFlow?: (ctx: HintContext) => FlowEditorState;
  diagramType?: DiagramType;
};

export type HintContext = {
  systemName: string;
  assignmentTitle: string;
};

const n = (
  id: string,
  type: FlowEditorState["nodes"][0]["type"],
  x: number,
  y: number,
  label: string,
  laneId: string | null = null
) => ({ id, type, x, y, label, laneId });

const e = (id: string, sourceId: string, targetId: string, label?: string) => ({
  id,
  sourceId,
  targetId,
  label,
});

/** 画面遷移図サンプル（画面エンティティを配置） */
const screenTransitionSample = (ctx: HintContext): FlowEditorState => ({
  nodes: [
    n("st-start", "start", 80, 120, "開始"),
    n("st-login", "screen", 160, 100, "ログイン画面"),
    n("st-menu", "screen", 380, 100, "メニュー画面"),
    n("st-list", "screen", 600, 40, `${ctx.systemName}一覧`),
    n("st-detail", "screen", 600, 160, `${ctx.systemName}詳細`),
    n("st-edit", "screen", 820, 100, "登録・編集画面"),
    n("st-end", "end", 1040, 120, "終了"),
  ],
  edges: [
    e("ste1", "st-start", "st-login"),
    e("ste2", "st-login", "st-menu", "認証成功"),
    e("ste3", "st-menu", "st-list", "一覧へ"),
    e("ste4", "st-menu", "st-detail", "詳細へ"),
    e("ste5", "st-list", "st-detail", "行選択"),
    e("ste6", "st-detail", "st-edit", "編集"),
    e("ste7", "st-list", "st-edit", "新規登録"),
    e("ste8", "st-edit", "st-list", "保存完了"),
    e("ste9", "st-menu", "st-end", "ログアウト"),
  ],
  lanes: [],
  notes: [],
});

/** 業務／アクティビティフローサンプル */
const activitySample = (ctx: HintContext): FlowEditorState => ({
  lanes: [
    { id: "lane-user", label: "利用者", x: 0, width: 220 },
    { id: "lane-staff", label: "担当者", x: 220, width: 220 },
    { id: "lane-sys", label: "システム", x: 440, width: 220 },
  ],
  nodes: [
    n("a-start", "start", 110, 50, "開始", "lane-user"),
    n("a1", "action", 40, 120, "ログインする", "lane-user"),
    n("a2", "action", 40, 220, `${ctx.systemName}を申請`, "lane-user"),
    n("a3", "action", 260, 220, "内容を確認する", "lane-staff"),
    n("a4", "branch", 550, 240, "承認OK?", "lane-sys"),
    n("a5", "action", 480, 340, "完了通知を送信", "lane-sys"),
    n("a6", "action", 480, 440, "差戻し通知", "lane-sys"),
    n("a-end", "end", 550, 540, "終了", "lane-sys"),
  ],
  edges: [
    e("ae1", "a-start", "a1"),
    e("ae2", "a1", "a2"),
    e("ae3", "a2", "a3"),
    e("ae4", "a3", "a4"),
    e("ae5", "a4", "a5", "yes"),
    e("ae6", "a4", "a6", "no"),
    e("ae7", "a5", "a-end"),
    e("ae8", "a6", "a2"),
  ],
  notes: [],
});

/** 構成・全体図サンプル（サーバ／DB等のエンティティ） */
const componentSample = (ctx: HintContext): FlowEditorState => ({
  nodes: [
    n("c-client", "client", 80, 80, "Webブラウザ"),
    n("c-mobile", "client", 80, 200, "スマホアプリ"),
    n("c-lb", "cloud", 320, 140, "ロードバランサ"),
    n("c-web", "server", 520, 80, "Webサーバ"),
    n("c-api", "server", 520, 200, `${ctx.systemName} API`),
    n("c-db", "database", 760, 140, "業務DB"),
    n("c-ext", "component", 760, 280, "外部連携I/F"),
  ],
  edges: [
    e("ce1", "c-client", "c-lb", "HTTPS"),
    e("ce2", "c-mobile", "c-lb", "HTTPS"),
    e("ce3", "c-lb", "c-web"),
    e("ce4", "c-lb", "c-api"),
    e("ce5", "c-web", "c-api"),
    e("ce6", "c-api", "c-db", "SQL"),
    e("ce7", "c-api", "c-ext", "API連携"),
  ],
  lanes: [],
  notes: [],
});

/** ネットワーク概要向け */
const networkSample = (_ctx: HintContext): FlowEditorState => ({
  nodes: [
    n("net-user", "client", 60, 120, "利用者端末"),
    n("net-fw", "component", 280, 120, "ファイアウォール"),
    n("net-dmz", "cloud", 480, 60, "DMZ"),
    n("net-web", "server", 480, 180, "公開Web"),
    n("net-app", "server", 700, 120, "APサーバ"),
    n("net-db", "database", 920, 120, "DBサーバ"),
  ],
  edges: [
    e("ne1", "net-user", "net-fw", "Internet"),
    e("ne2", "net-fw", "net-dmz"),
    e("ne3", "net-fw", "net-web"),
    e("ne4", "net-web", "net-app", "内網"),
    e("ne5", "net-app", "net-db"),
  ],
  lanes: [],
  notes: [],
});

const screenListSample = (ctx: HintContext) =>
  `画面ID | 画面名 | 概要
SCR-001 | ログイン画面 | 利用者認証を行う
SCR-002 | メニュー画面 | 主要機能への導線
SCR-003 | ${ctx.systemName}一覧画面 | 検索・一覧表示
SCR-004 | ${ctx.systemName}詳細画面 | 詳細情報の参照
SCR-005 | ${ctx.systemName}登録画面 | 新規データの登録
SCR-006 | ${ctx.systemName}編集画面 | 既存データの更新
SCR-007 | エラー画面 | 異常時のメッセージ表示`;

const batchListSample = (ctx: HintContext) =>
  `バッチID | バッチ名 | 概要 | 実行タイミング
BAT-001 | 日次集計バッチ | ${ctx.systemName}の日次集計 | 毎日 02:00
BAT-002 | マスタ取込バッチ | 外部マスタの取込 | 毎日 01:00
BAT-003 | 期限切れ通知バッチ | 期限間近データの通知 | 毎日 08:00
BAT-004 | ログアーカイブバッチ | 古いログの退避 | 毎週日曜 03:00`;

export const FIELD_HINTS: Partial<Record<keyof SubmissionFormData, FieldHintDef>> = {
  // --- 要件定義 ---
  systemOverviewRd: {
    requirement:
      "システムの全体像（利用者・主要機能・外部システムとの関係）を図で示します。誰が何のために使うかを一目で分かる構成にしてください。",
    diagramType: "component",
    sampleFlow: componentSample,
  },
  conceptualEr: {
    requirement:
      "主要なエンティティ（実体）と関連を概念レベルで示します。属性の詳細より「何が存在し、どう結びつくか」を重視します。",
    sampleText: (ctx) =>
      `エンティティ | 説明 | 関連
利用者 | システムを利用する人 | 申込を行う
${ctx.systemName} | 管理対象の中心データ | 利用者に紐づく
担当者 | 承認・処理を行う職員 | ${ctx.systemName}を処理する
マスタ | 区分・コードなどの辞書 | ${ctx.systemName}が参照する`,
  },
  businessFlow: {
    requirement:
      "業務の開始から完了までの流れを、役割（レーン）と処理・分岐で表現します。例外（差戻し等）も含めると評価が高くなります。",
    diagramType: "activity",
    sampleFlow: activitySample,
  },
  screenTransitionRd: {
    requirement:
      "画面同士の遷移関係を示します。画面名をノードとして配置し、どの操作・条件で次画面へ移るかを矢印ラベルで書いてください。",
    diagramType: "state",
    sampleFlow: screenTransitionSample,
  },
  screenListRd: {
    requirement:
      "システムに登場する画面の一覧です。画面ID・画面名・概要を表形式で列挙してください。",
    sampleText: screenListSample,
  },
  externalSystem: {
    requirement:
      "自システムと外部システム／外部サービスとの連携関係を図で示します。データの流れや連携方式が分かると良いです。",
    diagramType: "component",
    sampleFlow: (ctx) => ({
      nodes: [
        n("ex-self", "server", 300, 140, ctx.systemName),
        n("ex-auth", "cloud", 80, 60, "認証基盤"),
        n("ex-mail", "component", 80, 220, "メール配信"),
        n("ex-pay", "component", 520, 60, "決済サービス"),
        n("ex-legacy", "database", 520, 220, "既存基幹"),
      ],
      edges: [
        e("exe1", "ex-self", "ex-auth", "SSO"),
        e("exe2", "ex-self", "ex-mail", "通知"),
        e("exe3", "ex-self", "ex-pay", "決済API"),
        e("exe4", "ex-self", "ex-legacy", "データ連携"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  batchListRd: {
    requirement:
      "バッチ処理の一覧です。バッチID・名称・概要・実行タイミングを記載してください。",
    sampleText: batchListSample,
  },
  batchFlow: {
    requirement:
      "バッチの処理順序（取込→変換→更新→通知など）をフローで示します。開始・終了とエラー分岐があると良いです。",
    diagramType: "activity",
    sampleFlow: (ctx) => ({
      nodes: [
        n("bf-s", "start", 100, 40, "開始"),
        n("bf1", "action", 40, 120, "ファイル取込"),
        n("bf2", "action", 40, 220, "データ変換・検証"),
        n("bf3", "branch", 110, 340, "エラーあり?"),
        n("bf4", "action", 40, 440, `${ctx.systemName}更新`),
        n("bf5", "action", 280, 440, "エラーログ出力"),
        n("bf6", "action", 40, 540, "完了通知"),
        n("bf-e", "end", 100, 640, "終了"),
      ],
      edges: [
        e("bfe1", "bf-s", "bf1"),
        e("bfe2", "bf1", "bf2"),
        e("bfe3", "bf2", "bf3"),
        e("bfe4", "bf3", "bf4", "no"),
        e("bfe5", "bf3", "bf5", "yes"),
        e("bfe6", "bf4", "bf6"),
        e("bfe7", "bf5", "bf-e"),
        e("bfe8", "bf6", "bf-e"),
      ],
      lanes: [],
      notes: [],
    }),
  },

  // --- 基本設計 ---
  systemOverviewBd: {
    requirement:
      "基本設計レベルのシステム構成（クライアント／サーバ／DB／外部I/F）を具体的なコンポーネント名で示します。",
    diagramType: "component",
    sampleFlow: componentSample,
  },
  networkOverview: {
    requirement:
      "ネットワーク上の配置（利用者端末・FW・DMZ・AP・DBなど）と通信経路を示します。",
    diagramType: "component",
    sampleFlow: networkSample,
  },
  softwareOverview: {
    requirement:
      "ソフトウェアの層構成（プレゼンテーション／業務／データアクセスなど）や主要モジュールの関係を示します。",
    diagramType: "component",
    sampleFlow: (ctx) => ({
      nodes: [
        n("sw-ui", "client", 80, 100, "画面UI"),
        n("sw-api", "server", 320, 100, "API層"),
        n("sw-biz", "component", 560, 100, `${ctx.systemName}業務ロジック`),
        n("sw-dao", "component", 800, 100, "データアクセス"),
        n("sw-db", "database", 800, 240, "RDB"),
      ],
      edges: [
        e("swe1", "sw-ui", "sw-api"),
        e("swe2", "sw-api", "sw-biz"),
        e("swe3", "sw-biz", "sw-dao"),
        e("swe4", "sw-dao", "sw-db"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  hardwareOverview: {
    requirement:
      "ハードウェア／仮想マシン／クラウドリソースの構成を示します。冗長化やストレージも含めると良いです。",
    diagramType: "component",
    sampleFlow: (_ctx) => ({
      nodes: [
        n("hw-pc", "client", 60, 100, "利用者PC"),
        n("hw-lb", "cloud", 280, 100, "LB"),
        n("hw-web1", "server", 480, 40, "Web #1"),
        n("hw-web2", "server", 480, 160, "Web #2"),
        n("hw-db", "database", 700, 100, "DB（冗長）"),
      ],
      edges: [
        e("hwe1", "hw-pc", "hw-lb"),
        e("hwe2", "hw-lb", "hw-web1"),
        e("hwe3", "hw-lb", "hw-web2"),
        e("hwe4", "hw-web1", "hw-db"),
        e("hwe5", "hw-web2", "hw-db"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  logicalEr: {
    requirement:
      "論理ER図です。テーブル相当のエンティティ、主キー、外部キー関係を記載してください。",
    sampleText: (ctx) =>
      `エンティティ | PK | 主な属性 | FK
利用者 | 利用者ID | 氏名, メール | -
${ctx.systemName} | ${ctx.systemName}ID | ステータス, 作成日 | 利用者ID
明細 | 明細ID | 数量, 金額 | ${ctx.systemName}ID
担当者 | 担当者ID | 氏名, 権限 | -
承認履歴 | 履歴ID | 結果, 日時 | ${ctx.systemName}ID, 担当者ID`,
  },
  screenListBd: {
    requirement:
      "基本設計向け画面一覧です。画面ID・画面名・目的・主な操作を具体化してください。",
    sampleText: (ctx) =>
      `画面ID | 画面名 | 目的 | 主な操作
SCR-001 | ログイン画面 | 認証 | ログイン
SCR-002 | メニュー画面 | 導線 | 機能選択
SCR-003 | ${ctx.systemName}一覧 | 検索・一覧 | 検索, 詳細へ, 新規
SCR-004 | ${ctx.systemName}詳細 | 参照 | 編集, 戻る
SCR-005 | ${ctx.systemName}登録 | 新規登録 | 入力, 保存, キャンセル
SCR-006 | ${ctx.systemName}編集 | 更新 | 入力, 保存, キャンセル`,
  },
  screenTransitionBd: {
    requirement:
      "基本設計の画面遷移図です。画面名・遷移条件・戻る操作まで具体的に描いてください。",
    diagramType: "state",
    sampleFlow: screenTransitionSample,
  },
  individualScreenDesign: {
    requirement:
      "代表画面のレイアウト（項目配置・ボタン・バリデーション）を文章または簡易ワイヤーで示します。",
    sampleText: (ctx: HintContext) =>
      `【画面】${ctx.systemName}一覧画面 (SCR-003)

■ ヘッダ
- システム名 / ログインユーザ名 / ログアウト

■ 検索条件エリア
- キーワード（テキスト）
- ステータス（セレクト）
- [検索] [クリア]

■ 一覧テーブル
- 選択 | ID | 名称 | ステータス | 更新日 | 操作(詳細)

■ フッタ
- [新規登録] ページング`,
  },
  crudDiagram: {
    requirement:
      "機能とテーブルの CRUD（Create/Read/Update/Delete）対応表です。",
    sampleText: (ctx: HintContext) =>
      `機能 \\ テーブル | 利用者 | ${ctx.systemName} | 明細 | 承認履歴
ログイン | R | - | - | -
一覧照会 | - | R | R | -
新規登録 | - | C | C | -
更新 | - | U | C/U/D | -
承認 | - | U | - | C
削除 | - | D | D | -`,
  },
  ipoBasic: {
    requirement:
      "機能単位の IPO（Input / Process / Output）を基本設計レベルで記載します。",
    sampleText: (ctx: HintContext) =>
      `機能名: ${ctx.systemName}登録
入力(I): 画面入力項目（名称, 区分, 数量…）
処理(P): 入力チェック → 採番 → DB登録 → 完了メッセージ
出力(O): 登録完了画面 / エラーメッセージ`,
  },
  apiBasic: {
    requirement:
      "主要APIのエンドポイント・メソッド・用途を一覧化します。",
    sampleText: (ctx: HintContext) =>
      `メソッド | エンドポイント | 用途
POST | /api/auth/login | ログイン
GET | /api/${ctx.systemName} | 一覧取得
GET | /api/${ctx.systemName}/{id} | 詳細取得
POST | /api/${ctx.systemName} | 新規登録
PUT | /api/${ctx.systemName}/{id} | 更新
DELETE | /api/${ctx.systemName}/{id} | 削除`,
  },
  externalIfBasic: {
    requirement:
      "外部インターフェースの名称・相手先・方式・データの概要を定義します。",
    sampleText: (ctx: HintContext) =>
      `IF名 | 相手先 | 方式 | 概要
IF-MAIL | メール配信サービス | REST | 完了・差戻し通知
IF-AUTH | 認証基盤 | OIDC | シングルサインオン
IF-MST | 既存基幹 | ファイル連携 | マスタ日次取込（${ctx.systemName}関連）`,
  },
  batchListBd: {
    requirement: "基本設計のバッチ一覧（名称・スケジュール・概要）を記載します。",
    sampleText: batchListSample,
  },
  batchDefinition: {
    requirement: "代表バッチの処理内容・入出力・エラー時の扱いを定義します。",
    sampleText: (ctx: HintContext) =>
      `バッチ名: 日次集計バッチ
目的: ${ctx.systemName}の前日分を集計しレポート用テーブルへ反映
入力: トランザクションテーブル（前日分）
処理: 抽出 → 集計 → 結果テーブル更新 → 終了コード返却
出力: 集計結果テーブル / 処理ログ
エラー時: ロールバックし、監視へアラート`,
  },
  batchIpoBasic: {
    requirement: "バッチの IPO（入力ファイル／処理／出力）を基本レベルで示します。",
    sampleText: (ctx: HintContext) =>
      `バッチ: マスタ取込
入力(I): 外部マスタCSV
処理(P): レイアウトチェック → 差分判定 → ${ctx.systemName}関連マスタ更新
出力(O): マスタテーブル / 取込結果ログ`,
  },

  // --- 詳細設計 ---
  physicalEr: {
    requirement:
      "物理ER／テーブル定義です。カラム名・型・制約（PK/FK/NOT NULL）を記載してください。",
    sampleText: (ctx: HintContext) =>
      `テーブル: ${ctx.systemName}
カラム | 型 | 制約
id | UUID | PK
user_id | UUID | FK, NOT NULL
status | VARCHAR(20) | NOT NULL
created_at | TIMESTAMP | NOT NULL
updated_at | TIMESTAMP | NOT NULL`,
  },
  sqlList: {
    requirement: "主要SQLの一覧（ID・目的・対象テーブル）を示します。",
    sampleText: (ctx: HintContext) =>
      `SQL ID | 概要 | 対象
SQL-001 | ${ctx.systemName}一覧検索 | ${ctx.systemName}
SQL-002 | ${ctx.systemName}詳細取得 | ${ctx.systemName}, 明細
SQL-003 | ${ctx.systemName}登録 | ${ctx.systemName}
SQL-004 | 承認履歴追加 | 承認履歴`,
  },
  indexDistribution: {
    requirement: "検索性能のためのインデックス設計（テーブル・列・種別）を記載します。",
    sampleText: (ctx: HintContext) =>
      `テーブル | インデックス列 | 種別 | 目的
${ctx.systemName} | user_id | BTREE | 利用者別検索
${ctx.systemName} | status, created_at | BTREE | ステータス＋日付検索
明細 | ${ctx.systemName}_id | BTREE | 親紐付け`,
  },
  moduleStructure: {
    requirement: "モジュール／パッケージ構成と依存関係を図で示します。",
    diagramType: "component",
    sampleFlow: (ctx) => ({
      nodes: [
        n("m-ctrl", "component", 80, 100, "Controller"),
        n("m-svc", "component", 300, 100, `${ctx.systemName}Service`),
        n("m-repo", "component", 520, 100, "Repository"),
        n("m-dto", "component", 300, 240, "DTO/Entity"),
      ],
      edges: [
        e("me1", "m-ctrl", "m-svc"),
        e("me2", "m-svc", "m-repo"),
        e("me3", "m-svc", "m-dto"),
        e("me4", "m-repo", "m-dto"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  classDiagram: {
    requirement:
      "主要なクラスと関係（依存・集約など）を示します。クラス名をノードとして配置してください。",
    diagramType: "component",
    sampleFlow: (ctx) => ({
      nodes: [
        n("cl-ctrl", "component", 60, 80, `${ctx.systemName}Controller`),
        n("cl-svc", "component", 300, 80, `${ctx.systemName}Service`),
        n("cl-repo", "component", 540, 80, `${ctx.systemName}Repository`),
        n("cl-ent", "component", 300, 220, `${ctx.systemName}Entity`),
      ],
      edges: [
        e("cle1", "cl-ctrl", "cl-svc", "uses"),
        e("cle2", "cl-svc", "cl-repo", "uses"),
        e("cle3", "cl-repo", "cl-ent"),
        e("cle4", "cl-svc", "cl-ent"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  sequenceDiagram: {
    requirement:
      "代表ユースケースの処理順序（画面→API→サービス→DB）を流れとして示します。",
    diagramType: "activity",
    sampleFlow: (ctx) => ({
      nodes: [
        n("sq-s", "start", 100, 40, "開始"),
        n("sq1", "action", 40, 120, "画面: 保存押下"),
        n("sq2", "action", 40, 220, "API: 登録リクエスト"),
        n("sq3", "action", 40, 320, `Service: ${ctx.systemName}検証`),
        n("sq4", "action", 40, 420, "Repository: INSERT"),
        n("sq5", "action", 40, 520, "画面: 完了表示"),
        n("sq-e", "end", 100, 620, "終了"),
      ],
      edges: [
        e("sqe1", "sq-s", "sq1"),
        e("sqe2", "sq1", "sq2"),
        e("sqe3", "sq2", "sq3"),
        e("sqe4", "sq3", "sq4"),
        e("sqe5", "sq4", "sq5"),
        e("sqe6", "sq5", "sq-e"),
      ],
      lanes: [],
      notes: [],
    }),
  },
  activityDiagram: {
    requirement: "詳細な処理フロー（分岐・ループ含む）をアクティビティ図で示します。",
    diagramType: "activity",
    sampleFlow: activitySample,
  },
  ipoDetailed: {
    requirement: "物理名レベルの入出力を含む詳細IPOです。",
    sampleText: (ctx: HintContext) =>
      `機能: ${ctx.systemName}登録（詳細）
入力: name(VARCHAR), type_cd(CHAR), qty(INT), user_id(UUID)
処理: バリデーション → ID採番(UUID) → INSERT → 監査ログ
出力: 201 Created / 400 Validation Error`,
  },
  apiDetailed: {
    requirement: "APIのパラメータ・ステータスコード・レスポンス形式まで詳細化します。",
    sampleText: (ctx: HintContext) =>
      `POST /api/${ctx.systemName}
Request JSON: { "name": string, "typeCd": string, "qty": number }
Response 201: { "id": uuid, "status": "CREATED" }
Response 400: { "errors": [{ "field": string, "message": string }] }`,
  },
  externalIfDetailed: {
    requirement: "外部IFの電文レイアウト・接続方式・リトライ方針を詳細に定義します。",
    sampleText: `IF-MAIL 詳細
方式: HTTPS REST (JSON)
タイムアウト: 5秒 / リトライ: 3回（指数バックオフ）
Request: { "to": email, "templateId": string, "params": object }
Response: { "messageId": string, "status": "QUEUED" }`,
  },
  batchListDd: {
    requirement: "詳細設計向けバッチ一覧（ジョブ名・依存・再開可否など）です。",
    sampleText: batchListSample,
  },
  batchIpoDetailed: {
    requirement: "バッチの入出力をテーブル／ファイル物理名レベルで記載します。",
    sampleText: (ctx: HintContext) =>
      `バッチ: 日次集計
入力: t_${ctx.systemName}_tran (status='DONE', updated_at=前日)
処理: SUM(amount) GROUP BY type_cd
出力: t_${ctx.systemName}_daily_summary / batch_log`,
  },
  batchSequence: {
    requirement: "バッチ内部の処理順序をフローで示します。",
    diagramType: "activity",
    sampleFlow: (ctx) => ({
      nodes: [
        n("bs-s", "start", 100, 40, "開始"),
        n("bs1", "action", 40, 120, "排他ロック取得"),
        n("bs2", "action", 40, 220, "対象データ抽出"),
        n("bs3", "action", 40, 320, `${ctx.systemName}集計`),
        n("bs4", "action", 40, 420, "結果テーブル更新"),
        n("bs5", "action", 40, 520, "ロック解放・終了コード"),
        n("bs-e", "end", 100, 620, "終了"),
      ],
      edges: [
        e("bse1", "bs-s", "bs1"),
        e("bse2", "bs1", "bs2"),
        e("bse3", "bs2", "bs3"),
        e("bse4", "bs3", "bs4"),
        e("bse5", "bs4", "bs5"),
        e("bse6", "bs5", "bs-e"),
      ],
      lanes: [],
      notes: [],
    }),
  },
};

/** sampleText が関数の場合もあるので正規化 */
export const resolveSampleText = (
  def: FieldHintDef,
  ctx: HintContext
): string | undefined => {
  if (!def.sampleText) return undefined;
  return typeof def.sampleText === "function" ? def.sampleText(ctx) : def.sampleText;
};

export const buildHintContext = (assignmentTitle: string): HintContext => {
  // 「〜システム」などを短くしてエンティティ名に使う
  let systemName = assignmentTitle
    .replace(/向け/g, "")
    .replace(/システム.*$/g, "")
    .replace(/プラットフォーム.*$/g, "")
    .replace(/の設計$/g, "")
    .trim();
  if (!systemName || systemName.length > 16) {
    systemName = "対象データ";
  }
  return { systemName, assignmentTitle };
};
