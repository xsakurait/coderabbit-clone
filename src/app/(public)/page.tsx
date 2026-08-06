import React from "react";
import { IndustrySelector } from "./components/IndustrySelector";

const HomePage = () => {
  return (
    <div className="container">
      <div style={{ textAlign: "center", marginBottom: "3rem" }}>
        <h1 className="page-title" style={{ fontSize: "3rem", marginBottom: "1rem" }}>
          ArchitectAI
        </h1>
        <p className="page-subtitle" style={{ fontSize: "1.25rem", maxWidth: "600px", margin: "0 auto" }}>
          業界を選択し、AIからランダムに提案されるシステム課題に対して要件定義・基本設計・詳細設計の成果物を作成し、評価を受けましょう。
        </p>
      </div>

      <IndustrySelector />
    </div>
  );
};

export default HomePage;
