import { Navigation } from '@/components/Navigation';

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      <Navigation />
      <main className="flex-1 relative overflow-y-auto">
        {children}
      </main>
    </div>
  );
}
