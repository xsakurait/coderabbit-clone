import React from 'react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { notFound } from 'next/navigation';
import { MarkdownRenderer } from '@/components/MarkdownRenderer';

type EvaluationPageProps = {
  params: Promise<{ id: string }>;
};

const EvaluationPage = async ({ params }: EvaluationPageProps) => {
  const resolvedParams = await params;
  const evaluation = await prisma.evaluation.findUnique({
    where: { id: resolvedParams.id },
  });

  if (!evaluation) {
    notFound();
  }

  return (
    <div className="container">
      <h1 className="page-title">評価結果</h1>
      
      <div className="card" style={{ marginBottom: '2rem' }}>
        <h2 className="form-label" style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }}>総合スコア: {evaluation.score}点</h2>
        
        <div style={{ marginTop: '2rem' }}>
          <h3 className="form-label">AIからのフィードバック</h3>
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius)' }}>
            <MarkdownRenderer content={evaluation.feedback} />
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="form-label" style={{ fontSize: '1.5rem' }}>模範解答</h2>
        <div style={{ padding: '1rem', backgroundColor: 'rgba(16, 185, 129, 0.1)', border: '1px solid var(--success-color)', borderRadius: 'var(--radius)' }}>
          <MarkdownRenderer content={evaluation.modelAnswer} />
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: '3rem' }}>
        <Link href="/" className="btn btn-primary" style={{ textDecoration: 'none' }}>
          別の課題に挑戦する
        </Link>
      </div>
    </div>
  );
};

export default EvaluationPage;
