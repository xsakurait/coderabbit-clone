"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { submitAndEvaluate } from '@/actions/evaluation';

export function SubmissionForm({ assignmentId, models }: { assignmentId: string; models: string[] }) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedModel, setSelectedModel] = useState("random");
  const [formData, setFormData] = useState({
    businessFlow: '1. ユーザーがログインする\n2. 貸出希望の書籍を検索する\n3. 貸出ボタンを押す\n4. システムが在庫を確認し、貸出処理を行う',
    functionList: '・ログイン機能\n・書籍検索機能\n・貸出処理機能\n・返却処理機能',
    networkDiagram: '[Webブラウザ] --(HTTPS)--> [Webサーバー/APサーバー] --(内部通信)--> [DBサーバー]',
    tableDefinition: 'Users: id, name, email, password\nBooks: id, title, author, isbn, stock\nLoans: id, user_id, book_id, loan_date, return_date',
    erDiagram: 'Users(1) --- (N)Loans\nBooks(1) --- (N)Loans',
    screenLayout: 'ヘッダー: 検索バー、ユーザー名\nメイン: おすすめ書籍一覧、貸出ランキング',
    reportLayout: '貸出証明書: 貸出日、ユーザー名、書籍名、返却期限',
    functionalDesign: '貸出処理: 1.在庫チェック 2.Loansテーブルにレコード追加 3.Booksテーブルのstockを-1',
    dbPhysicalDesign: 'Usersテーブル: id(INT, PK), name(VARCHAR(50)), email(VARCHAR(100), UNIQUE)',
  });

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const result = await submitAndEvaluate(assignmentId, formData, selectedModel);
      if (result.success) {
        router.push(`/evaluation/${result.evaluationId}`);
      }
    } catch (error) {
      console.error(error);
      alert('提出に失敗しました');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group" style={{ backgroundColor: 'var(--bg-color)', padding: '1rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)' }}>
        <label className="form-label">AI評価モデルの選択</label>
        <select 
          value={selectedModel} 
          onChange={(e) => setSelectedModel(e.target.value)}
          style={{ width: '100%', padding: '0.5rem', borderRadius: 'var(--radius)', border: '1px solid var(--border-color)', backgroundColor: 'var(--card-bg)', color: 'var(--text-color)' }}
        >
          <option value="random">Auto (ランダムに分散して利用枠を節約)</option>
          {models.map(model => (
            <option key={model} value={model}>{model}</option>
          ))}
        </select>
      </div>

      <div className="form-group">
        <label className="form-label">業務フロー</label>
        <textarea name="businessFlow" value={formData.businessFlow} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">機能一覧表</label>
        <textarea name="functionList" value={formData.functionList} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">ネットワーク構成図</label>
        <textarea name="networkDiagram" value={formData.networkDiagram} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">テーブル定義</label>
        <textarea name="tableDefinition" value={formData.tableDefinition} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">ER図</label>
        <textarea name="erDiagram" value={formData.erDiagram} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">画面レイアウト</label>
        <textarea name="screenLayout" value={formData.screenLayout} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">帳票レイアウト</label>
        <textarea name="reportLayout" value={formData.reportLayout} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">機能設計書</label>
        <textarea name="functionalDesign" value={formData.functionalDesign} onChange={handleChange} className="form-textarea" required />
      </div>
      <div className="form-group">
        <label className="form-label">データベース物理設計書</label>
        <textarea name="dbPhysicalDesign" value={formData.dbPhysicalDesign} onChange={handleChange} className="form-textarea" required />
      </div>
      
      <div style={{ textAlign: 'center', marginTop: '2rem' }}>
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'AIが評価中...' : 'AIに評価を依頼する'}
        </button>
      </div>
    </form>
  );
}
