"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { MessageSquare, LayoutDashboard } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

export function Navigation() {
  const pathname = usePathname();
  const { data } = useQuery<{ user?: { _id: string; role: string; projectId: string; name: string } }>({ 
    queryKey: ['session'],
    queryFn: async () => {
      const res = await fetch('/api/auth/me');
      return res.json();
    }
  });

  const isAdmin = data?.user?.role === 'admin';

  return (
    <div className="w-64 border-r border-border bg-card/60 backdrop-blur-xl hidden md:flex flex-col animate-fade-in shadow-[4px_0_24px_-12px_rgba(0,0,0,0.1)] relative z-10" data-testid="sidebar-nav">
      <div className="h-16 flex items-center px-6 border-b border-border/60">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-indigo-500 shadow-sm flex items-center justify-center text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
          </div>
          <h1 className="font-bold text-lg tracking-tight">Debales AI</h1>
        </div>
      </div>
      
      <div className="flex-1 px-4 py-6 space-y-1">
        <div className="px-3 mb-3 text-[10px] font-bold text-muted-foreground/80 tracking-widest uppercase">Workspace</div>
        
        <Link 
          href="/chat" 
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group",
            pathname === '/chat' 
              ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          <MessageSquare className={cn("w-4 h-4 transition-transform group-hover:scale-110", pathname === '/chat' ? "text-primary-foreground" : "")} />
          Assistant
        </Link>

        {isAdmin && (
          <Link 
            href="/admin" 
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group mt-2",
              pathname === '/admin' 
                ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <LayoutDashboard className={cn("w-4 h-4 transition-transform group-hover:scale-110", pathname === '/admin' ? "text-primary-foreground" : "")} />
            Admin Dashboard
          </Link>
        )}
      </div>
      
      {data?.user && (
        <div className="p-4 border-t border-border/60 bg-muted/30">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-xs ring-1 ring-primary/30">
              {data.user.name.charAt(0)}
            </div>
            <div className="flex flex-col">
              <span className="text-sm font-semibold truncate max-w-[140px]">{data.user.name}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{data.user.role}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
