"use client";

import { useQuery } from '@tanstack/react-query';
import { Loader2, AlertCircle, LayoutDashboard, TrendingUp, Users, Activity } from 'lucide-react';

const iconMap: Record<string, any> = {
  indigo: <TrendingUp className="w-5 h-5 text-indigo-500" />,
  emerald: <Users className="w-5 h-5 text-emerald-500" />,
  rose: <Activity className="w-5 h-5 text-rose-500" />,
};

const colorBorderMap: Record<string, string> = {
  indigo: 'border-indigo-500/20 bg-indigo-500/5',
  emerald: 'border-emerald-500/20 bg-emerald-500/5',
  rose: 'border-rose-500/20 bg-rose-500/5',
};

function StatCard({ widget }: { widget: any }) {
  return (
    <div className={`p-6 rounded-2xl border bg-card shadow-sm hover:shadow-md transition-shadow animate-slide-up ${colorBorderMap[widget.color] || 'border-border/60'}`}>
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-sm font-semibold text-muted-foreground">{widget.label}</h3>
        <div className="p-2 bg-background rounded-lg shadow-sm border border-border/50">
          {iconMap[widget.color] || <LayoutDashboard className="w-4 h-4 text-primary" />}
        </div>
      </div>
      <div className="text-3xl font-bold tracking-tight text-foreground">{widget.value}</div>
    </div>
  );
}

function ListWidget({ widget }: { widget: any }) {
  return (
    <div className="p-6 rounded-2xl border border-border/60 bg-card shadow-sm animate-slide-up lg:col-span-2">
      <h3 className="text-lg font-bold mb-4">{widget.label}</h3>
      <div className="space-y-3">
        {widget.items?.map((item: string, i: number) => (
          <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-muted/50 border border-border/50 hover:bg-muted transition-colors">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-sm font-medium">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartWidget({ widget }: { widget: any }) {
  return (
    <div className="p-6 rounded-2xl border border-border/60 bg-card shadow-sm animate-slide-up lg:col-span-2">
      <h3 className="text-lg font-bold mb-5">{widget.label}</h3>
      <div className="h-48 flex items-end gap-2 pb-2 mt-4 relative">
        {/* Chart horizontal grid lines */}
        <div className="absolute inset-x-0 bottom-[25%] h-px bg-border/40" />
        <div className="absolute inset-x-0 bottom-[50%] h-px bg-border/40" />
        <div className="absolute inset-x-0 bottom-[75%] h-px bg-border/40" />
      
        {widget.data?.map((val: number, i: number) => {
          const max = Math.max(...widget.data) * 1.1; // Add 10% headroom
          const height = `${(val / max) * 100}%`;
          return (
            <div key={i} className="flex-1 bg-primary/10 rounded-t-lg relative group transition-all hover:bg-primary/20 h-full flex items-end z-10">
              <div 
                className="w-full bg-gradient-to-t from-primary/80 to-indigo-400 rounded-t-md transition-all duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-inner" 
                style={{ height }}
              />
              <div className="absolute -top-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-foreground text-background text-xs py-1.5 px-2.5 rounded-md font-bold shadow-lg pointer-events-none">
                {val}
                <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 border-2 border-transparent border-t-foreground" />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex w-full justify-between mt-3 text-xs text-muted-foreground font-semibold px-2 uppercase tracking-widest">
        {widget.data?.map((_: any, i: number) => <span key={i}>Q{i + 1}</span>)}
      </div>
    </div>
  );
}

function WidgetRenderer({ widget }: { widget: any }) {
  switch (widget.type) {
    case 'stat_card': return <StatCard widget={widget} />;
    case 'list_widget': return <ListWidget widget={widget} />;
    case 'chart_widget': return <ChartWidget widget={widget} />;
    default: return <div className="p-4 border border-dashed rounded-xl border-destructive/50 text-destructive text-sm font-medium bg-destructive/5">Unknown widget: {widget.type}</div>;
  }
}

export function AdminDashboard() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['adminConfig'],
    queryFn: async () => {
      const res = await fetch('/api/admin/config');
      if (res.status === 401 || res.status === 403) throw new Error("Unauthorized. Admin access required.");
      if (!res.ok) throw new Error("Failed to load dashboard configuration.");
      return res.json();
    },
    retry: 1
  });

  if (isLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 h-full bg-background" data-testid="admin-dashboard-loading">
        <Loader2 className="w-8 h-8 animate-spin text-primary mb-4" />
        <p className="text-muted-foreground font-medium animate-pulse">Loading secure workspace configuration...</p>
      </div>
    );
  }

  if (error || data?.error) {
    return (
      <div className="flex-1 p-8 bg-background" data-testid="admin-dashboard-error">
        <div className="flex gap-5 p-6 rounded-3xl border border-rose-500/20 bg-gradient-to-br from-rose-500/10 to-transparent items-start max-w-2xl mx-auto mt-10 shadow-[0_8px_30px_rgb(0,0,0,0.04)] animate-slide-up">
          <div className="bg-rose-500/20 p-3 rounded-2xl">
            <AlertCircle className="w-6 h-6 text-rose-600 shrink-0" />
          </div>
          <div className="pt-1">
            <h2 className="text-xl font-extrabold text-rose-600 tracking-tight">Access Restricted</h2>
            <p className="text-rose-600/80 mt-1 font-medium leading-relaxed">{data?.error || (error as Error).message}</p>
          </div>
        </div>
      </div>
    );
  }

  const { config } = data;

  return (
    <div className="flex-1 p-6 md:p-10 bg-background w-full" data-testid="admin-dashboard-region">
      <div className="max-w-7xl mx-auto">
        <div className="mb-10 animate-slide-up relative">
          <div className="absolute -left-10 top-0 bottom-0 w-1 bg-gradient-to-b from-primary to-transparent rounded-r hidden md:block"></div>
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">{config?.title || "Dashboard"}</h1>
          <p className="text-muted-foreground mt-2 font-medium">Dynamically generated layout loaded from MongoDB configuration.</p>
        </div>

        <div className="space-y-12">
          {config?.sections?.map((section: any, idx: number) => (
            <section key={section.id} className="animate-slide-up" style={{ animationFillMode: 'both', animationDelay: `${idx * 150}ms` }}>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center border border-primary/20">
                  <LayoutDashboard className="w-4 h-4 text-primary" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight">{section.title}</h2>
              </div>
              <div className={`grid gap-6 ${section.layout === 'flex' ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 md:grid-cols-3'}`}>
                {section.widgets?.map((widget: any, i: number) => (
                  <WidgetRenderer key={i} widget={widget} />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
