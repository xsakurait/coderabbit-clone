import { expect, test, vi } from 'vitest'
import { fetchRandomAssignment } from '../assignment'
import { prisma } from '@/lib/prisma'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    assignment: {
      findFirst: vi.fn(),
      create: vi.fn(),
    },
  },
}))

test('fetchRandomAssignment returns an assignment', async () => {
  const mockAssignment = {
    id: '1',
    title: 'Test Assignment',
    description: 'Test Description',
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  // findFirst が null を返すケースをモック
  vi.mocked(prisma.assignment.findFirst).mockResolvedValueOnce(null)
  vi.mocked(prisma.assignment.create).mockResolvedValueOnce(mockAssignment)

  const result = await fetchRandomAssignment()
  expect(result).toEqual(mockAssignment)
  expect(prisma.assignment.create).toHaveBeenCalled()
})
