'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Building2, LogIn, KeyRound, UserPlus, AlertCircle, CheckCircle2 } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login, logout, currentUser } = useAuth();
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [invitedNoticeUser, setInvitedNoticeUser] = useState<any>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInvitedNoticeUser(null);

    const res = login(loginId.trim(), password.trim());
    if (res.success) {
      router.push('/workspace');
    } else {
      setErrorMsg(res.message);
      if (res.user?.status === 'INVITED') {
        setInvitedNoticeUser(res.user);
      }
    }
  };

  return (
    <div className="max-w-md mx-auto py-10">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-600 text-white flex items-center justify-center mx-auto shadow-md shadow-sky-500/20">
            <Building2 className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">부서 포틀릿 로그인</h1>
          <p className="text-xs text-slate-500">
            부서 업무 시스템 및 개인 맞춤형 대시보드를 이용하세요.
          </p>
        </div>

        {/* Already Logged-in Notice */}
        {currentUser && (
          <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 text-xs space-y-3">
            <div className="flex items-center gap-2 font-bold text-sm text-sky-950">
              <CheckCircle2 className="w-4 h-4 text-sky-600" />
              <span>현재 로그인된 상태입니다</span>
            </div>
            <p>
              <strong>{currentUser.name}</strong> ({currentUser.login_id}) 님으로 접속 중입니다. (권한: {currentUser.role}, 상태: {currentUser.status})
            </p>
            <div className="flex items-center gap-2 pt-1">
              <Link
                href="/workspace"
                className="flex-1 text-center py-2 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-xs"
              >
                My Workspace 이동
              </Link>
              <button
                type="button"
                onClick={logout}
                className="px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 bg-white hover:bg-slate-100 border border-slate-200"
              >
                로그아웃 후 재로그인
              </button>
            </div>
          </div>
        )}

        {/* Error / Status Alert */}
        {errorMsg && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">{errorMsg}</p>
              {invitedNoticeUser && (
                <div className="pt-2">
                  <Link
                    href={`/set-password?login_id=${encodeURIComponent(invitedNoticeUser.login_id)}&email=${encodeURIComponent(invitedNoticeUser.email)}`}
                    className="inline-flex items-center gap-1 font-bold text-amber-700 hover:underline"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>[최초 비밀번호 설정 페이지로 바로 이동]</span>
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">아이디</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="아이디를 입력하세요 (예: admin)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-slate-50/50"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호를 입력하세요"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-slate-50/50"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-md shadow-sky-500/20 transition-all flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            <span>로그인</span>
          </button>
        </form>

        {/* Sub Links */}
        <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 text-center text-xs">
          <Link
            href="/set-password"
            className="text-amber-700 hover:text-amber-800 font-medium flex items-center justify-center gap-1"
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>사전 등록된 ID 이신가요? 최초 비밀번호 설정하기</span>
          </Link>

          <Link
            href="/signup"
            className="text-sky-600 hover:text-sky-700 font-medium flex items-center justify-center gap-1 mt-1"
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>신규 회원 가입 신청하기 (승인제)</span>
          </Link>
        </div>



      </div>
    </div>
  );
}
