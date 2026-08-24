import type { Metadata } from 'next';
import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import Header from '@/components/Header';

export const metadata: Metadata = {
  title: '부서 맞춤형 포틀릿 북마크 & 시스템 포털',
  description: '부서 업무 사이트 통합 포틀릿 포털 및 개인 맞춤형 대시보드',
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
          <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {children}
          </main>
          <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
            <div className="max-w-7xl mx-auto px-4">
              <p>© 2026 Department Portlet Portal System. All rights reserved.</p>
              <p className="mt-1 text-slate-400">부서 맞춤형 업무 포털 및 이중 가입 관리 시스템</p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
