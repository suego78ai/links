'use client';

import React, { useState, useRef, useEffect } from 'react';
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
  ChevronDown,
  Monitor,
  Play,
  BookmarkPlus,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Header() {
  const { currentUser, logout, switchDemoUser } = useAuth();
  const pathname = usePathname();

  const [isWidgetMenuOpen, setIsWidgetMenuOpen] = useState(false);
  const [selectedWidgetUrl, setSelectedWidgetUrl] = useState<'domain' | 'local'>('domain');
  const [loadingAction, setLoadingAction] = useState<'launch' | 'shortcut' | null>(null);
  const [widgetMessage, setWidgetMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);
  const widgetMenuRef = useRef<HTMLDivElement>(null);

  const getTargetUrl = () => {
    return selectedWidgetUrl === 'domain' ? 'https://links.mojuk.kr/' : 'http://localhost:2114/';
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (widgetMenuRef.current && !widgetMenuRef.current.contains(e.target as Node)) {
        setIsWidgetMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLaunchWidget = async () => {
    setLoadingAction('launch');
    setWidgetMessage(null);
    const targetUrl = getTargetUrl();
    try {
      const res = await fetch('/api/widget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'launch', url: targetUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setWidgetMessage({ text: data.message || '바탕화면 위젯이 실행되었습니다!', type: 'success' });
        setTimeout(() => setIsWidgetMenuOpen(false), 2400);
      } else {
        setWidgetMessage({ text: data.message || '실행 실패', type: 'error' });
      }
    } catch (err: any) {
      setWidgetMessage({ text: '위젯 실행 요청 중 오류가 발생했습니다.', type: 'error' });
    } finally {
      setLoadingAction(null);
    }
  };

  const handleCreateShortcut = async () => {
    setLoadingAction('shortcut');
    setWidgetMessage(null);
    const targetUrl = getTargetUrl();
    try {
      const res = await fetch('/api/widget', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'create-shortcut', url: targetUrl }),
      });
      const data = await res.json();
      if (data.success) {
        setWidgetMessage({ text: data.message || '바탕화면에 바로가기가 생성되었습니다!', type: 'success' });
      } else {
        setWidgetMessage({ text: data.message || '바로가기 생성 실패', type: 'error' });
      }
    } catch (err: any) {
      setWidgetMessage({ text: '바로가기 생성 요청 중 오류가 발생했습니다.', type: 'error' });
    } finally {
      setLoadingAction(null);
    }
  };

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
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-[1700px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Name (50% larger) */}
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-sky-600 to-blue-700 text-white flex items-center justify-center shadow-md shadow-sky-500/25 group-hover:scale-105 transition-transform">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <span className="font-black text-xl sm:text-2xl text-slate-900 tracking-tight block leading-tight">
                  main
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-sky-600 font-bold tracking-wider uppercase block">
                    MAIN PORTAL
                  </span>
                  <span className="px-1.5 py-0.2 rounded-md text-[10px] font-black bg-amber-100 text-amber-800 border border-amber-300">
                    2027학년도
                  </span>
                </div>
              </div>
            </Link>

            {/* Main Navigation (50% larger) */}
            <nav className="hidden md:flex items-center gap-2">
              <Link
                href="/"
                className={`px-4 py-2.5 rounded-xl text-base font-bold transition-all ${
                  pathname === '/'
                    ? 'bg-sky-50 text-sky-700 font-extrabold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                main (홈)
              </Link>

              <Link
                href="/workspace"
                className={`px-4 py-2.5 rounded-xl text-base font-bold transition-all flex items-center gap-2 ${
                  pathname === '/workspace'
                    ? 'bg-sky-50 text-sky-700 font-extrabold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <LayoutDashboard className="w-5 h-5 text-sky-600" />
                My Workspace (개인 업무)
              </Link>

              {currentUser?.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className={`px-4 py-2.5 rounded-xl text-base font-bold transition-all flex items-center gap-2 ${
                    pathname === '/admin'
                      ? 'bg-indigo-50 text-indigo-700 font-extrabold shadow-xs'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <ShieldAlert className="w-5 h-5 text-indigo-600" />
                  관리자 센터
                </Link>
              )}
            </nav>
          </div>

          {/* Right Action Bar (50% larger) */}
          <div className="flex items-center gap-3">

            {/* Desktop Widget Dropdown Menu */}
            <div className="relative" ref={widgetMenuRef}>
              <button
                onClick={() => setIsWidgetMenuOpen(!isWidgetMenuOpen)}
                className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-900 text-white hover:bg-slate-800 shadow-sm shadow-slate-900/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
                title="바탕화면 위젯 실행 및 바로가기"
              >
                <Monitor className="w-4 h-4 text-sky-400" />
                <span className="hidden sm:inline">바탕화면 위젯</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${isWidgetMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isWidgetMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 sm:w-88 bg-white rounded-2xl shadow-2xl border border-slate-200 py-3 px-3.5 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-1 py-1 mb-2.5 border-b border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black text-slate-400 tracking-wider uppercase">Desktop Widget</span>
                      <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {selectedWidgetUrl === 'domain' ? '인터넷 도메인' : '로컬 개발'}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 mt-0.5">내 컴퓨터 바탕화면 위젯</h4>
                    <p className="text-[11px] text-slate-500 mt-0.5">바탕화면에 크기와 위치를 맞춰두고 사용하세요.</p>

                    {/* 접속 대상 URL 선택 탭 */}
                    <div className="flex items-center gap-1.5 mt-2.5 p-1 bg-slate-100 rounded-xl">
                      <button
                        onClick={() => setSelectedWidgetUrl('domain')}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                          selectedWidgetUrl === 'domain'
                            ? 'bg-white text-sky-700 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <span>🌐</span>
                        <span>links.mojuk.kr</span>
                      </button>
                      <button
                        onClick={() => setSelectedWidgetUrl('local')}
                        className={`flex-1 py-1.5 px-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 ${
                          selectedWidgetUrl === 'local'
                            ? 'bg-white text-indigo-700 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        <span>💻</span>
                        <span>localhost:2114</span>
                      </button>
                    </div>
                  </div>

                  {widgetMessage && (
                    <div className={`mb-3 p-2.5 rounded-xl text-xs flex items-start gap-2 ${
                      widgetMessage.type === 'success' 
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' 
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}>
                      {widgetMessage.type === 'success' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <span>{widgetMessage.text}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    {/* 1. 위젯 실행 버튼 */}
                    <button
                      onClick={handleLaunchWidget}
                      disabled={loadingAction !== null}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-sky-50 text-slate-800 hover:text-sky-700 transition-colors flex items-center justify-between group disabled:opacity-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center group-hover:bg-sky-600 group-hover:text-white transition-colors">
                          {loadingAction === 'launch' ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Play className="w-4 h-4 fill-current" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">위젯 창 지금 실행</div>
                          <div className="text-[10px] text-slate-400">
                            {selectedWidgetUrl === 'domain' ? 'https://links.mojuk.kr/ 주소로 열기' : 'localhost:2114 로컬 주소로 열기'}
                          </div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-sky-600 px-2 py-0.5 rounded-md bg-sky-100/70">실행</span>
                    </button>

                    {/* 2. 바탕화면 바로가기 생성 버튼 */}
                    <button
                      onClick={handleCreateShortcut}
                      disabled={loadingAction !== null}
                      className="w-full text-left p-2.5 rounded-xl hover:bg-indigo-50 text-slate-800 hover:text-indigo-700 transition-colors flex items-center justify-between group disabled:opacity-50"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-600 flex items-center justify-center group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                          {loadingAction === 'shortcut' ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <BookmarkPlus className="w-4 h-4" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs sm:text-sm font-bold">바탕화면 바로가기 생성</div>
                          <div className="text-[10px] text-slate-400">내 PC 바탕화면에 바로가기 아이콘 생성</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-indigo-600 px-2 py-0.5 rounded-md bg-indigo-100/70">생성</span>
                    </button>

                    <div className="border-t border-slate-100 my-1 pt-1"></div>

                    {/* 3. 원격 PC용 간편 설치기 (.bat) 다운로드 */}
                    <a
                      href="/api/widget?type=installer"
                      download="바탕화면_위젯_설치.bat"
                      className="w-full text-left p-2 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors flex items-center justify-between group block"
                      title="다른 PC에서 파이썬 없이도 Edge 앱 모드로 바로가기를 생성합니다"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                          <Download className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold">원격 PC용 간편 설치기 다운로드</div>
                          <div className="text-[10px] text-slate-400">다른 PC에서 파이썬 없이 바로가기 생성 (.bat)</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 px-1.5 py-0.5 rounded bg-emerald-50">.bat</span>
                    </a>

                    {/* 4. 인터넷 바로가기 (.url) 다운로드 */}
                    <a
                      href="/api/widget"
                      download="포털위젯_바로가기.url"
                      className="w-full text-left p-2 rounded-xl hover:bg-slate-100 text-slate-700 transition-colors flex items-center justify-between group block"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center group-hover:bg-slate-700 group-hover:text-white transition-colors">
                          <Download className="w-3.5 h-3.5" />
                        </div>
                        <div>
                          <div className="text-xs font-bold">웹 바로가기 다운로드</div>
                          <div className="text-[10px] text-slate-400">인터넷 단축키 파일 (.url)</div>
                        </div>
                      </div>
                      <span className="text-[10px] font-bold text-slate-500 px-1.5 py-0.5 rounded bg-slate-100">.url</span>
                    </a>
                  </div>
                </div>
              )}
            </div>
            
            {/* Demo Quick Switcher Dropdown (주석 처리됨) */}
            {/*
            <div className="relative group">
              <button className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 transition-colors shadow-xs">
                <Sparkles className="w-4 h-4 text-sky-600" />
                <span>데모 계정 전환</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>
              <div className="absolute right-0 top-full mt-1.5 w-64 bg-white rounded-2xl shadow-xl border border-slate-200 py-2.5 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-4 py-1.5 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  계정 상태별 시뮬레이션
                </div>
                <button
                  onClick={() => switchDemoUser('ADMIN')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center justify-between font-medium"
                >
                  <span>🛡️ 관리자 (ADMIN)</span>
                  <span className="text-xs text-emerald-600 font-bold">Active</span>
                </button>
                <button
                  onClick={() => switchDemoUser('ACTIVE_USER')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-sky-50 hover:text-sky-700 flex items-center justify-between font-medium"
                >
                  <span>👤 일반 승인 유저</span>
                  <span className="text-xs text-emerald-600 font-bold">Active</span>
                </button>
                <button
                  onClick={() => switchDemoUser('INVITED_USER')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-amber-50 hover:text-amber-700 flex items-center justify-between font-medium"
                >
                  <span>✉️ 사전 등록 유저</span>
                  <span className="text-xs text-amber-600 font-bold">Invited</span>
                </button>
                <button
                  onClick={() => switchDemoUser('PENDING_USER')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-700 hover:bg-orange-50 hover:text-orange-700 flex items-center justify-between font-medium"
                >
                  <span>⏳ 승인 대기 유저</span>
                  <span className="text-xs text-orange-600 font-bold">Pending</span>
                </button>
                <div className="border-t border-slate-100 my-1.5"></div>
                <button
                  onClick={() => switchDemoUser('GUEST')}
                  className="w-full text-left px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 flex items-center justify-between font-medium"
                >
                  <span>🌐 비로그인 (Guest)</span>
                </button>
              </div>
            </div>
            */}

            {/* Auth Buttons */}
            {currentUser ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <div className="hidden sm:flex flex-col items-end">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-slate-800">{currentUser.name}</span>
                    <span className="text-xs text-slate-400">({currentUser.login_id})</span>
                  </div>
                  <div className="mt-0.5">{getStatusBadge()}</div>
                </div>

                <button
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-600 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                  title="로그아웃"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">로그아웃</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 pl-2">
                {/* 
                <Link
                  href="/set-password"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>사전등록 비밀번호</span>
                </Link>
                */}
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors"
                >
                  <LogIn className="w-4 h-4" />
                  <span>로그인</span>
                </Link>
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-md shadow-sky-500/20 transition-all"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>신규 가입</span>
                </Link>
              </div>
            )}

          </div>

        </div>
      </div>
    </header>
  );
}
