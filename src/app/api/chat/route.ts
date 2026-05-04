export const dynamic = 'force-dynamic';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ChatMessageSchema } from '@/lib/zod-schemas';
import { canChat } from '@/lib/access';
import { getCurrentUser } from '@/lib/auth';
import { processChat } from '@/services/aiService';
import dbConnect from '@/lib/mongoose';

export async function POST(req: NextRequest) {
  try {
    await dbConnect();
    const user = await getCurrentUser();
    
    if (!user || !canChat(user.role)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = ChatMessageSchema.safeParse(body);
    
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input', details: parsed.error }, { status: 400 });
    }

    const { projectId, productInstanceId, messages } = parsed.data;

    // Optional cross-tenant check depending on how projectIds is shaped, fall back to standard matching
    if (user.projectId !== projectId && user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden: Cross-tenant access denied' }, { status: 403 });
    }

    const result = await processChat(projectId, productInstanceId, messages);

    if (!result) {
      return NextResponse.json({ error: 'No result from AI service' }, { status: 502 });
    }

    if (result.type === 'error') {
      return NextResponse.json({ error: result.error }, { status: 502 });
    }

    if (result.type === 'ok') {
      return NextResponse.json({ assistant: result.text }, { status: 200 });
    }

    if (result.type === 'stream') {
      return new Response(result.stream, {
        headers: {
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache, no-transform',
          Connection: 'keep-alive',
        },
      });
    }

    return NextResponse.json({ error: 'Unhandled AI service result' }, { status: 500 });
  } catch (error: any) {
    console.error('Chat API Error:', error);
    return NextResponse.json({ error: error.message || 'Server error' }, { status: 500 });
  }
}
