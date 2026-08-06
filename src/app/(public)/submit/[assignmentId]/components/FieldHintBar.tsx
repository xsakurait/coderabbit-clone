"use client";

import React from "react";

type FieldHintBarProps = {
  requirement: string;
  hintOpen: boolean;
  onShowHint: () => void;
  onApplyBigHint: () => void;
  hasBigHint: boolean;
};

export const FieldHintBar = ({
  requirement,
  hintOpen,
  onShowHint,
  onApplyBigHint,
  hasBigHint,
}: FieldHintBarProps) => {
  return (
    <div className="field-hint-bar">
      <div className="field-hint-actions">
        <button type="button" className="hint-btn" onClick={onShowHint}>
          ヒント
        </button>
        {hintOpen && hasBigHint && (
          <button type="button" className="hint-btn big" onClick={onApplyBigHint}>
            特大ヒント
          </button>
        )}
      </div>
      {hintOpen && (
        <div className="field-hint-body">
          <strong>この項目で求められていること</strong>
          <p>{requirement}</p>
          {hasBigHint && (
            <p className="field-hint-next">
              続けて「特大ヒント」を押すと、記入例（図ならエンティティ、一覧なら画面名など）が入ります。
            </p>
          )}
        </div>
      )}

      <style jsx>{`
        .field-hint-bar {
          margin-bottom: 0.75rem;
        }
        .field-hint-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 0.5rem;
          margin-bottom: 0.5rem;
        }
        .hint-btn {
          padding: 0.35rem 0.85rem;
          font-size: 0.8rem;
          font-weight: 700;
          border-radius: 6px;
          border: 1px solid var(--border-color);
          background: var(--card-bg);
          color: var(--text-color);
          cursor: pointer;
        }
        .hint-btn:hover {
          border-color: var(--primary-color);
          color: var(--primary-color);
        }
        .hint-btn.big {
          background: linear-gradient(135deg, #f59e0b 0%, #ea580c 100%);
          border-color: transparent;
          color: white;
        }
        .hint-btn.big:hover {
          filter: brightness(1.05);
          color: white;
        }
        .field-hint-body {
          background: #fffbeb;
          border: 1px solid #fde68a;
          border-radius: 8px;
          padding: 0.75rem 1rem;
          font-size: 0.85rem;
          color: #78350f;
          line-height: 1.6;
        }
        .field-hint-body strong {
          display: block;
          margin-bottom: 0.25rem;
          font-size: 0.8rem;
        }
        .field-hint-body p {
          margin: 0;
        }
        .field-hint-next {
          margin-top: 0.5rem !important;
          font-size: 0.78rem;
          opacity: 0.85;
        }
      `}</style>
    </div>
  );
};
