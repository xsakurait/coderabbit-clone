import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "上流工程設計評価 AI App",
  description: "AIが実務形式の要件を提示し、上流工程の設計成果物を評価します。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body>
        <header className="header">
          <div className="header-inner">
            <div className="header-title">ArchitectAI</div>
            <nav>
              <span className="badge">v1.0.0</span>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
