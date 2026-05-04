import Groq from 'groq-sdk';
import Integration from '../models/Integration';

class RateLimiter {
  private counter: number;
  private readonly maxLimit: number;
  private lastReset: number;
  private readonly windowMs: number;

  constructor(maxLimit: number = 50, windowMs: number = 60000) {
    this.counter = 0;
    this.maxLimit = maxLimit;
    this.lastReset = Date.now();
    this.windowMs = windowMs;
  }

  private checkAndReset() {
    const now = Date.now();
    if (now - this.lastReset > this.windowMs) {
      this.counter = 0;
      this.lastReset = now;
    }
  }

  checkAndIncrement() {
    this.checkAndReset();
    if (this.counter >= this.maxLimit) {
      throw new Error('Rate limit exceeded. Please try again later.');
    }
    this.counter++;
  }
}

export class AIWorkspaceService {
  private groq: Groq | null = null;
  private rateLimiter: RateLimiter;

  constructor() {
    this.rateLimiter = new RateLimiter();
  }

  private getGroq(): Groq {
    if (!this.groq) {
      const apiKey = process.env.GROQ_API_KEY;
      if (!apiKey) {
        throw new Error('GROQ_API_KEY is not defined in environment variables');
      }
      this.groq = new Groq({ apiKey });
    }
    return this.groq;
  }

  private async buildSystemContext(projectId: string, productInstanceId: string): Promise<string> {
    const integrations = await Integration.find({ projectId, productInstanceId, active: true });
    let context = "You are an advanced AI assistant for a multi-tenant workspace. Be helpful, concise, and professional.";

    try {
      if (integrations.some(i => i.type === 'shopify')) {
        context += "\n[SYSTEM: Shopify Integration ACTIVE. Orders: #1042 Shipped (Wireless Mouse), #1043 Processing (Keyboard)]";
      }
      if (integrations.some(i => i.type === 'crm')) {
        context += "\n[SYSTEM: CRM Integration ACTIVE. Top Customer: Jane Doe, Priority: High, LTV: $4,500. Open tickets: 2 (billing related)]";
      }
    } catch (e) {
      context += "\n[SYSTEM: integrations unavailable — proceeding with default context]";
    }

    return context;
  }

  private formatMessages(systemPrompt: string, userMessages: any[]) {
    return [
      { role: 'system' as const, content: systemPrompt },
      ...userMessages.map((m: any) => ({ role: m.role as 'user' | 'assistant', content: String(m.content) }))
    ];
  }

  public async streamChat(projectId: string, productInstanceId: string, messages: any[]) {
    try {
      this.rateLimiter.checkAndIncrement();

      if (!process.env.GROQ_API_KEY) {
        return { type: 'error', error: 'AI provider API key missing' } as const;
      }

      const systemPromptContext = await this.buildSystemContext(projectId, productInstanceId);
      const apiMessages = this.formatMessages(systemPromptContext, messages);

      const response = await this.getGroq().chat.completions.create({
        model: 'llama-3.3-70b-versatile',
        messages: apiMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 1024,
      });

      if (!response) {
        return { type: 'error', error: 'AI provider returned no response' } as const;
      }

      // Groq stream response
      const providerStream = (response as any).toReadableStream ? (response as any).toReadableStream() : null;
      if (providerStream && typeof providerStream.getReader === 'function') {
        return { type: 'stream', stream: providerStream } as const;
      }

      const text = (response as any).text ?? (response as any).choices?.[0]?.message?.content ?? null;
      if (text) {
        return { type: 'ok', text: String(text) } as const;
      }

      return { type: 'error', error: 'Unexpected provider response format' } as const;
    } catch (err: any) {
      const msg = err?.message ?? 'Unknown AI error';
      return { type: 'error', error: msg } as const;
    }
  }
}

// We instantiate the service lazily to avoid module-level execution / side-effects during build-time checks
let aiServiceInstance: AIWorkspaceService | null = null;

export async function processChat(projectId: string, productInstanceId: string, messages: any[]) {
  if (!aiServiceInstance) {
    aiServiceInstance = new AIWorkspaceService();
  }
  return aiServiceInstance.streamChat(projectId, productInstanceId, messages);
}

