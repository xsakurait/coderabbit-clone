import { NextResponse } from 'next/server';

export async function GET() {
  // モックのユーザー情報を返す
  return NextResponse.json({
    id: 'user-1',
    name: 'Test User',
    email: 'test@example.com',
  });
}
