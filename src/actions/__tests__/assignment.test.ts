import { expect, test, vi } from 'vitest';
import { fetchRandomAssignment, generateAssignmentByIndustry } from '../assignment';
import { prisma } from '@/lib/prisma';
import { openrouter } from '@/lib/openrouter';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    assignment: {
      findFirst: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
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

test('fetchRandomAssignment returns an assignment', async () => {
  const mockAssignment = {
    id: '1',
    title: 'Test Assignment',
    description: 'Test Description',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  vi.mocked(prisma.assignment.findFirst).mockResolvedValueOnce(null);
  vi.mocked(prisma.assignment.create).mockResolvedValueOnce(mockAssignment);

  const result = await fetchRandomAssignment();
  expect(result).toEqual(mockAssignment);
  expect(prisma.assignment.create).toHaveBeenCalled();
});

test('generateAssignmentByIndustry returns a generated assignment via AI', async () => {
  const mockAssignment = {
    id: '2',
    title: '医療・ヘルスケア向けスマート院内処方・在庫管理システム',
    description: '病院内での処方を自動化するシステムです。',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockApiResponse = {
    choices: [
      {
        message: {
          content: JSON.stringify({
            title: '医療・ヘルスケア向けスマート院内処方・在庫管理システム',
            description: '病院内での処方を自動化するシステムです。',
          }),
        },
      },
    ],
  };

  vi.mocked(openrouter.chat.completions.create).mockResolvedValueOnce(mockApiResponse as any);
  vi.mocked(prisma.assignment.create).mockResolvedValueOnce(mockAssignment);

  const result = await generateAssignmentByIndustry('医療・ヘルスケア');
  expect(result).toEqual(mockAssignment);
  expect(prisma.assignment.create).toHaveBeenCalled();
});

test('generateAssignmentByIndustry falls back to template on error', async () => {
  const mockAssignment = {
    id: '3',
    title: 'オムニチャネルOMO在庫統合プラットフォーム',
    description: '実店舗とECの在庫を同期します。',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // OpenRouterが例外を投げるケースをシミュレート
  vi.mocked(openrouter.chat.completions.create).mockRejectedValueOnce(new Error('API Error'));
  vi.mocked(prisma.assignment.create).mockResolvedValueOnce(mockAssignment);

  const result = await generateAssignmentByIndustry('小売・EC');
  expect(result).toEqual(mockAssignment);
  expect(prisma.assignment.create).toHaveBeenCalled();
});
