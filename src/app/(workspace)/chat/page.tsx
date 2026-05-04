import { ChatUI } from '@/components/ChatUI';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function ChatPage() {
  const user = await getCurrentUser();
  if (!user) return redirect('/');

  return (
    <div className="h-full flex flex-col pt-16 md:pt-0 relative">
      <div className="md:hidden absolute top-0 left-0 right-0 h-16 border-b border-border/60 bg-card/80 backdrop-blur-xl flex items-center px-4 z-20 shadow-sm">
        <h1 className="font-bold text-lg tracking-tight bg-gradient-to-r from-primary to-indigo-500 bg-clip-text text-transparent">Debales AI</h1>
      </div>
      <ChatUI />
    </div>
  );
}
