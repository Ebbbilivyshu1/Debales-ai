"use client";
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { User, LogOut, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

export function LoginSim() {
  const queryClient = useQueryClient();
  const [isOpen, setIsOpen] = useState(false);

  // TanStack Query usage for data fetching inside UI
  const { data, isLoading } = useQuery<{ user?: { _id: string; role: string; projectId: string; name: string } }>({
    queryKey: ['session'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me');
      return res.json();
    }
  });

  const loginMutation = useMutation({
    mutationFn: async (userId: string) => {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId })
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['session'] });
      setIsOpen(false);
      window.location.reload(); 
    }
  });

  if (isLoading) return null;

  return (
    <div className="fixed top-4 right-4 z-50" data-testid="login-simulator">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 bg-gradient-to-r from-card to-muted border border-border shadow-md rounded-full px-5 py-2.5 text-sm font-semibold transition-all hover:scale-105 hover:shadow-lg active:scale-95"
      >
        {loginMutation.isPending ? <Loader2 className="w-5 h-5 animate-spin text-primary" /> : <User className="w-5 h-5 text-primary" />}
        {data?.user ? data.user.name : "Login As Member"}
      </button>

      {isOpen && (
        <div className="absolute top-14 right-0 w-72 bg-card border border-border/60 rounded-2xl shadow-[0_10px_40px_-10px_rgba(0,0,0,0.1)] p-3 animate-slide-up flex flex-col gap-1 backdrop-blur-xl bg-opacity-95">
          <div className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase px-3 py-1 mt-1">Company A Workspace</div>
          <button 
            onClick={() => loginMutation.mutate('60d5ec49f1b2c83344cc0001')}
            disabled={loginMutation.isPending}
            className={cn("text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-200", data?.user?._id === '60d5ec49f1b2c83344cc0001' ? "bg-primary text-primary-foreground font-medium shadow-sm" : "hover:bg-muted")}
          >
            Alice (Admin / Config Access)
          </button>
          <button 
            onClick={() => loginMutation.mutate('60d5ec49f1b2c83344cc0002')}
            disabled={loginMutation.isPending}
            className={cn("text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-200", data?.user?._id === '60d5ec49f1b2c83344cc0002' ? "bg-primary text-primary-foreground font-medium shadow-sm" : "hover:bg-muted")}
          >
            Bob (Standard Member)
          </button>

          <div className="h-px bg-border/50 my-2 rounded-full" />
          
          <div className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase px-3 py-1">Company B Workspace</div>
          <button 
            onClick={() => loginMutation.mutate('60d5ec49f1b2c83344cc0003')}
            disabled={loginMutation.isPending}
            className={cn("text-left px-3 py-2.5 rounded-xl text-sm transition-all duration-200", data?.user?._id === '60d5ec49f1b2c83344cc0003' ? "bg-primary text-primary-foreground font-medium shadow-sm" : "hover:bg-muted")}
          >
            Charlie (Admin / Ext. Integrations)
          </button>

          {data?.user && (
            <>
              <div className="h-px bg-border/50 my-2 rounded-full" />
              <button 
                onClick={() => {
                  document.cookie = "simulated_user_id=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;";
                  window.location.reload();
                }}
                className="flex items-center gap-2 text-left px-3 py-2.5 rounded-xl text-sm font-medium text-rose-500 hover:bg-rose-500/10 transition-colors"
              >
                <LogOut className="w-4 h-4" /> Sign Out
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
