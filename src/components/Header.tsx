'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { 
  Building2, 
  LayoutDashboard, 
  ShieldAlert, 
  UserCheck, 
  LogOut, 
  LogIn, 
  UserPlus, 
  KeyRound, 
  Sparkles,
  ChevronDown
} from 'lucide-react';

export default function Header() {
  const { currentUser, logout, switchDemoUser } = useAuth();
  const pathname = usePathname();

  const getStatusBadge = () => {
    if (!currentUser) return null;
    switch (currentUser.status) {
      case 'ACTIVE':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            ACTIVE (승인됨)
          </span>
        );
      case 'INVITED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 border border-amber-200">
            INVITED (비밀번호 미설정)
          </span>
        );
      case 'PENDING':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-orange-100 text-orange-800 border border-orange-200">
            PENDING (승인대기)
          </span>
        );
      case 'BLOCKED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200">
            BLOCKED (차단됨)
          </span>
        );
      case 'REJECTED':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-300">
            REJECTED (반려됨)
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/20 group-hover:scale-105 transition-transform">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <span className="font-bold text-lg text-slate-900 tracking-tight block leading-tight">
                  부서 포틀릿 포털
                </span>
                <span className="text-[10px] text-sky-600 font-medium tracking-wider uppercase block">
                  Department Portlet Portal
                </span>
              </div>
            </Link>

            {/* Main Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              <Link
                href="/"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                  pathname === '/'
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                공용 포틀릿 메인
              </Link>

              <Link
                href="/workspace"
                className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  pathname === '/workspace'
                    ? 'bg-sky-50 text-sky-700 font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-sky-600" />
                My Workspace (개인 업무)
              </Link>

              {currentUser?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                    pathname === '/admin'
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-indigo-600" />
                  관리자 센터
                </Link>
              )}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="flex items-center gap-3">
            
            {/* Demo Quick Switcher Dropdown */}
            <div className="relative group">
              <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                <span>데모 계정 전환</span>
                <ChevronDown className="w-3 h-3 text-slate-500" />
              </button>
              <div className="absolute right-0 top-full mt-1 w-56 bg-white rounded-xl shadow-xl border border-slate-200 py-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  계정 상태별 시뮬레이션
                </div>
                <button
                  onClick={() => switchDemoUser('ADMIN')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center justify-between"
                >
                  <span>🛡️ 관리자 (ADMIN)</span>
                  <span className="text-[10px] text-emerald-600">Active</span>
                </button>
                <button
                  onClick={() => switchDemoUser('ACTIVE_USER')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center justify-between"
                >
                  <span>👤 일반 승인 유저</span>
                  <span className="text-[10px] text-emerald-600">Active</span>
                </button>
                <button
                  onClick={() => switchDemoUser('INVITED_USER')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-amber-50 hover:text-amber-700 flex items-center justify-between"
                >
                  <span>✉️ 사전 등록 유저</span>
                  <span className="text-[10px] text-amber-600">Invited</span>
                </button>
                <button
                  onClick={() => switchDemoUser('PENDING_USER')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-700 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-between"
                >
                  <span>⏳ 승인 대기 유저</span>
                  <span className="text-[10px] text-orange-600">Pending</span>
                </button>
                <div className="border-t border-slate-100 my-1"></div>
                <button
                  onClick={() => switchDemoUser('GUEST')}
                  className="w-full text-left px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 flex items-center justify-between"
                >
                  <span>🌐 비로그인 (Guest)</span>
                </button>
              </div>
            </div>

            {/* Auth Buttons */}
            {currentUser ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="hidden sm:flex flex-col items-end">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-bold text-slate-800">{currentUser.name}</span>
                    <span className="text-[11px] text-slate-400">({currentUser.login_id})</span>
                  </div>
                  <div className="mt-0.5">{getStatusBadge()}</div>
                </div>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">로그아웃</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                <Link
                  href="/set-password"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>사전등록 비밀번호 설정</span>
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>로그인</span>
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-sm shadow-sky-500/20 transition-all"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>신규 가입 신청</span>
                </Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
