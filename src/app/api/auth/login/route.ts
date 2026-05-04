import { NextRequest, NextResponse } from 'next/server';
import { USER_ID_COOKIE, SEED_USERS } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const { userId } = await req.json();
  const user = SEED_USERS.find(u => u._id === userId);
  
  if (!user) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  const response = NextResponse.json({ success: true, user });
  response.cookies.set({
    name: USER_ID_COOKIE,
    value: userId,
    path: '/',
    httpOnly: true, // Server-side
    secure: process.env.NODE_ENV === 'production',
  });
  return response;
}
