import { NextResponse } from 'next/server';

export const GET = async () => {
  // モックのユーザー情報を返す
  return NextResponse.json({
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
  });
};
