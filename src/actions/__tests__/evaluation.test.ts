import { expect, test, vi } from 'vitest';
import { submitAndEvaluate } from '../evaluation';
import { prisma } from '@/lib/prisma';
import { openrouter } from '@/lib/openrouter';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    submission: {
      create: vi.fn(),
    },
    evaluation: {
      create: vi.fn(),
    },
  },
}));

vi.mock('@/lib/openrouter', () => ({
  openrouter: {
    chat: {
      completions: {
        create: vi.fn(),
      },
    },
  },
}));

vi.mock('../evaluation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../evaluation')>();
  return {
    ...actual,
    getAvailableModels: vi.fn().mockResolvedValue(['google/gemma-3-27b-it:free']),
  };
});

test('submitAndEvaluate returns evaluation result successfully', async () => {
  const mockSubmission = {
    id: 'sub-123',
    assignmentId: 'assign-123',
  };

  const mockEvaluation = {
    id: 'eval-123',
    submissionId: 'sub-123',
    score: 85,
    feedback: '良い設計です。',
    modelAnswer: 'これが模範解答です。',
  };

  const mockApiResponse = {
    choices: [
      {
        message: {
          content: JSON.stringify({
            score: 85,
            feedback: '良い設計です。',
            modelAnswer: 'これが模範解答です。',
          }),
        },
      },
    ],
  };

  vi.mocked(prisma.submission.create).mockResolvedValueOnce(mockSubmission as any);
  vi.mocked(openrouter.chat.completions.create).mockResolvedValueOnce(mockApiResponse as any);
  vi.mocked(prisma.evaluation.create).mockResolvedValueOnce(mockEvaluation as any);

  const result = await submitAndEvaluate('assign-123', {
    businessFlow: 'フロー',
    functionList: '一覧',
    networkDiagram: '構成図',
    tableDefinition: 'テーブル',
    erDiagram: 'ER',
    screenLayout: 'レイアウト',
    reportLayout: '帳票',
    functionalDesign: '機能設計',
    dbPhysicalDesign: '物理設計',
  }, 'google/gemma-3-27b-it:free');

  expect(result).toEqual({
    success: true,
    evaluationId: 'eval-123',
    score: 85,
    feedback: '良い設計です。',
    modelAnswer: 'これが模範解答です。',
  });
  expect(prisma.submission.create).toHaveBeenCalled();
  expect(openrouter.chat.completions.create).toHaveBeenCalled();
  expect(prisma.evaluation.create).toHaveBeenCalled();
});
