import type { Metadata } from 'next';
import './globals.css';
import { Providers } from '@/providers/QueryProvider';
import { LoginSim } from '@/components/LoginSim';

export const metadata: Metadata = {
  title: 'Debales AI Assistant',
  description: 'Multi-tenant Config-Driven AI Assistant Workspace',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-foreground animate-fade-in font-sans">
        <Providers>
          {/* Global Simulated Session Link allowing user swapping immediately */}
          <LoginSim />
          {children}
        </Providers>
      </body>
    </html>
  );
}
