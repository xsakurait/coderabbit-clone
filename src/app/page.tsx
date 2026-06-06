import Link from 'next/link';
import { fetchRandomAssignment } from '@/actions/assignment';

export default async function Home() {
  const assignment = await fetchRandomAssignment();

  return (
    <div className="container">
      <div className="card">
        <h1 className="page-title">システム設計課題</h1>
        <p className="page-subtitle">以下の要件に従い、上流工程の設計成果物を提出してください。</p>
        
        <div style={{ marginBottom: '2rem' }}>
          <h2 className="form-label">課題タイトル</h2>
          <p style={{ fontSize: '1.25rem', fontWeight: 'bold' }}>{assignment.title}</p>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h2 className="form-label">要件詳細</h2>
          <div style={{ padding: '1rem', backgroundColor: 'var(--bg-color)', borderRadius: 'var(--radius)', whiteSpace: 'pre-wrap' }}>
            {assignment.description}
          </div>
        </div>

        <div style={{ textAlign: 'center', marginTop: '3rem' }}>
          <Link href={`/submit/${assignment.id}`} className="btn btn-primary">
            設計成果物を提出する
          </Link>
        </div>
      </div>
    </div>
  );
}
