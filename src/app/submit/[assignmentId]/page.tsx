import { SubmissionForm } from './SubmissionForm';
import { getAvailableModels } from '@/actions/evaluation';

export default async function SubmitPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const resolvedParams = await params;
  const models = await getAvailableModels();

  return (
    <div className="container">
      <h1 className="page-title">成果物提出</h1>
      <p className="page-subtitle">各項目に設計内容を入力してください。</p>
      
      <div className="card">
        <SubmissionForm assignmentId={resolvedParams.assignmentId} models={models} />
      </div>
    </div>
  );
}
