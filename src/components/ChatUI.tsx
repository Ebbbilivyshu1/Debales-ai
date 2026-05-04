"use client";

import { useState, useEffect, useRef } from 'react';
import { Send, User as UserIcon, Loader2, Sparkles, AlertCircle } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

type Message = { role: 'user' | 'assistant'; content: string };

export function ChatUI() {
  const { data } = useQuery<{ user?: { _id: string; role: string; projectId: string; name: string } }>({
    queryKey: ['session'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me');
      return res.json();
    }
  });

  const projectId = data?.user?.projectId;
  const productA = '60d5ec49f1b2c83344cc2001';
  const productB = '60d5ec49f1b2c83344cc2002';
  const isA = projectId === '60d5ec49f1b2c83344cc1001';
  const productInstanceId = isA ? productA : productB;

  const welcomeMessage: Message = {
    role: 'assistant',
    content: `Welcome! I'm your ${isA ? 'Sales (Company A)' : 'Support (Company B)'} AI Assistant. I have secure access to your ${isA ? 'CRM & Shopify' : 'Support Desk'} data. How can I help you today?`
  };

  const [messages, setMessages] = useState<Message[]>([welcomeMessage]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Reset when user/project changes
  useEffect(() => {
    setMessages([welcomeMessage]);
    setError(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || isLoading || !data?.user) return;

    const userMessage: Message = { role: 'user', content: text };
    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId,
          productInstanceId,
          messages: updatedMessages.map(m => ({ role: m.role, content: m.content }))
        })
      });

      if (!res.ok) {
        const json = await res.json().catch(() => null);
        setError(json?.error ?? `Error ${res.status}`);
        setIsLoading(false);
        // Remove empty placeholder
        setMessages(prev => prev.filter(m => m.content !== ''));
        return;
      }

      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      const ct = res.headers.get('content-type') ?? '';
      if (ct.includes('text/event-stream')) {
        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let done = false;
        let buffer = '';
        let assistantContent = '';

        while (!done) {
          const { value, done: rDone } = await reader.read();
          done = rDone;
          if (value) {
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split(/\n\n|\n/); // support standard and NextJS SSE
            for (let i = 0; i < events.length - 1; i++) {
              let raw = events[i].trim();
              if (raw.startsWith('data: ')) raw = raw.slice(6).trim();
              if (raw.startsWith('0:')) raw = raw.slice(2).trim(); // handle old ai/react quirk if present
              
              if (!raw) continue;
              if (raw === '[DONE]' || raw === '"[DONE]"') {
                setIsLoading(false);
                return;
              }

              try {
                const parsed = JSON.parse(raw);
                const delta = parsed?.delta ?? parsed?.text ?? parsed?.choices?.[0]?.delta?.content ?? parsed;
                if (typeof delta === 'string') {
                  assistantContent += delta;
                }
              } catch {
                // If it's pure raw string, just append after removing quotes if needed
                let clean = raw.replace(/^"|"$/g, '');
                clean = clean.replace(/\\n/g, '\n').replace(/\\"/g, '"');
                assistantContent += clean;
              }

              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: 'assistant', content: assistantContent };
                return updated;
              });
            }
            buffer = events[events.length - 1]; // Keep remainder
          }
        }
        setIsLoading(false);
        return;
      }

      // JSON Fallback
      const json = await res.json().catch(() => null);
      if (json?.assistant) {
        setMessages(prev => {
          const updated = [...prev];
          updated[updated.length - 1] = { role: 'assistant', content: json.assistant };
          return updated;
        });
      } else if (json?.error) {
        setError(json.error);
        setMessages(prev => prev.slice(0, -1)); // remove placeholder
      } else {
        setError('Empty response received from the assistant.');
        setMessages(prev => prev.slice(0, -1)); // remove placeholder
      }

    } catch (err: any) {
      setError(err?.message ?? 'Network error');
      setMessages(prev => prev.filter(m => m.content !== '')); // remove blank placeholder on error
    } finally {
      setIsLoading(false);
    }
  };

  if (!data?.user) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-3">
        <Loader2 className="animate-spin w-8 h-8 text-primary" />
        <p className="text-sm">Loading your secure workspace...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-background relative" data-testid="chat-ui-region">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none" />

      <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 relative z-10 pb-28">
        {messages.map((m, idx) => (
          <div key={idx} className={cn("flex gap-4 animate-slide-up w-full max-w-4xl mx-auto", m.role === 'user' ? "flex-row-reverse" : "flex-row")}>
            <div className={cn("w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 shadow-sm", m.role === 'user' ? "bg-primary text-primary-foreground shadow-primary/20" : "bg-card border border-border/60 text-primary")}>
              {m.role === 'user' ? <UserIcon size={18} /> : <Sparkles size={18} />}
            </div>
            <div className={cn("px-5 py-3.5 rounded-2xl max-w-[85%] shadow-sm whitespace-pre-wrap break-words leading-relaxed text-[15px]",
              m.role === 'user'
                ? "bg-primary/5 text-foreground border border-primary/20"
                : "bg-card border border-border/60 text-foreground"
            )}>
              {m.content || <span className="inline-block w-2 h-4 bg-primary animate-pulse rounded-sm" />}
            </div>
          </div>
        ))}

        {isLoading && messages[messages.length - 1]?.content === '' && (
          <div className="flex gap-4 animate-slide-up w-full max-w-4xl mx-auto">
            <div className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 bg-card border border-border/60 text-primary shadow-sm">
              <Loader2 className="w-5 h-5 animate-spin" />
            </div>
            <div className="px-5 py-3.5 rounded-2xl bg-card border border-border/60 shadow-sm flex items-center gap-3 text-sm">
              <div className="flex space-x-1 items-center">
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
              <span className="text-xs tracking-wider uppercase bg-primary/10 text-primary px-2 py-0.5 rounded border border-primary/20">Analyzing secure tenant context</span>
            </div>
          </div>
        )}

        {error && (
          <div className="flex gap-3 w-full max-w-4xl mx-auto items-start p-4 rounded-2xl bg-destructive/10 border border-destructive/30 text-destructive text-sm">
            <AlertCircle size={16} className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} className="h-4" />
      </div>

      <div className="p-4 md:p-6 bg-background/80 backdrop-blur-xl border-t border-border/50 absolute bottom-0 left-0 right-0 z-20">
        <form onSubmit={sendMessage} className="relative flex items-center max-w-4xl mx-auto w-full group">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-indigo-500/20 rounded-full blur-md opacity-0 group-focus-within:opacity-100 transition-opacity duration-500 -z-10" />
          <input
            className="w-full bg-card border-border border py-4 pl-6 pr-14 rounded-full focus:outline-none shadow-sm transition-shadow focus:shadow-md text-sm"
            value={input}
            placeholder="Ask your secure AI assistant anything..."
            onChange={e => setInput(e.target.value)}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute right-2 top-2 bottom-2 aspect-square flex items-center justify-center bg-primary hover:bg-primary/90 text-primary-foreground rounded-full transition-transform active:scale-95 disabled:opacity-50 disabled:active:scale-100 shadow-md shadow-primary/20"
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} className="translate-x-[-1px] translate-y-[1px]" />}
          </button>
        </form>
      </div>
    </div>
  );
}
