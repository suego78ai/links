import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: '2027학년도 부서 통합 포틀릿 포털 | main',
  description: '2027학년도 최신 학년도 기준 부서 업무 사이트 통합 포틀릿 포털 및 개인 맞춤형 대시보드',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="antialiased text-slate-800 bg-slate-50 min-h-screen flex flex-col">
        <AuthProvider>
          <Header />
          <main className="flex-1 max-w-[1700px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
            {children}
          </main>
          <footer className="bg-white/80 border-t border-slate-200 py-3 text-center text-xs text-slate-400">
            <div className="max-w-[1700px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-1 text-[11px]">
              <p>© 2026 Department Portlet Portal System. All rights reserved.</p>
              <p>부서 맞춤형 업무 포털 및 통합 링크 시스템</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
