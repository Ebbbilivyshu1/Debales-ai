import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';

export default async function Home() {
  const user = await getCurrentUser();
  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center relative overflow-hidden bg-background">
        {/* Decorative background blurs */}
        <div className="absolute top-[20%] left-[20%] w-96 h-96 bg-primary/20 rounded-full mix-blend-multiply filter blur-[128px] opacity-70 animate-pulse-slow"></div>
        <div className="absolute bottom-[20%] right-[20%] w-96 h-96 bg-violet-500/20 rounded-full mix-blend-multiply filter blur-[128px] opacity-70 animate-pulse-slow delay-700"></div>
        
        <div className="relative flex flex-col items-center gap-5 animate-slide-up text-center p-10 border border-border/80 bg-card/60 backdrop-blur-xl rounded-3xl shadow-2xl max-w-md w-full">
          <div className="w-16 h-16 bg-gradient-to-br from-primary to-indigo-500 text-white rounded-2xl flex items-center justify-center mb-2 shadow-lg shadow-primary/20">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Debales AI</h1>
          <p className="text-muted-foreground text-sm font-medium px-4">Experience a fully config-driven multi-tenant workspace.</p>
          
          <div className="mt-8 pt-6 border-t border-border/60 w-full animate-fade-in">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-4">Select User on Top Right</p>
            <div className="flex items-center justify-center group">
              <div className="h-10 px-6 rounded-full bg-primary/10 text-primary font-medium flex items-center gap-2 transition-all duration-300">
                Click "Login As Member" above
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Redirect authenticated user to their main workspace shell
  redirect('/chat');
}
