'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { UserPlus, CheckCircle2, AlertCircle, ArrowLeft, Sparkles } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();

  const [loginId, setLoginId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [isSuccess, setIsSuccess] = useState(false);
  const [isAutoApproved, setIsAutoApproved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (password !== confirmPassword) {
      setErrorMsg('비밀번호와 비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    const res = signup(loginId.trim(), name.trim(), email.trim(), password.trim());
    if (res.success) {
      setIsAutoApproved(Boolean(res.isAutoApproved));
      setIsSuccess(true);
    } else {
      setErrorMsg(res.message);
    }
  };

  if (isSuccess) {
    return (
      <div className="max-w-md mx-auto py-12">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl text-center space-y-4">
          <div className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto ${
            isAutoApproved ? 'bg-emerald-100 text-emerald-600' : 'bg-orange-100 text-orange-600'
          }`}>
            <CheckCircle2 className="w-8 h-8" />
          </div>
          
          <h2 className="text-2xl font-bold text-slate-900">
            {isAutoApproved ? '자동 승인 완료 (ACTIVE)' : '가입 신청 완료 (PENDING)'}
          </h2>

          <p className="text-xs text-slate-600 leading-relaxed">
            {isAutoApproved ? (
              <>
                <strong className="text-emerald-700 font-semibold">@inhatc.ac.kr</strong> 공식 이메일이 확인되어 별도 대기 없이 계정이 즉시 승인(<span className="font-semibold text-emerald-600">ACTIVE</span>)되었습니다.<br />
                지금 바로 로그인 후 부서 포틀릿 포털을 이용하세요.
              </>
            ) : (
              <>
                가입 신청이 정상적으로 등록되었습니다.<br />
                부서 관리자가 승인(<span className="font-semibold text-emerald-600">ACTIVE</span>)을 완료한 후 정상 서비스 이용이 가능합니다.
              </>
            )}
          </p>

          <div className="pt-4 flex flex-col gap-2">
            <Link
              href="/login"
              className="w-full py-2.5 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-md shadow-sky-500/20"
            >
              로그인 화면으로 이동
            </Link>
            <Link href="/" className="text-xs text-slate-500 hover:text-slate-700">
              메인 포틀릿 페이지로 이동
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-8">
      <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
        
        {/* Header */}
        <div className="text-center space-y-1.5">
          <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">신규 회원 가입 신청</h1>
          <p className="text-xs text-slate-500">
            가입 후 부서 관리자 승인 절차를 거쳐 활성화됩니다.
          </p>
        </div>

        {/* Auto Approval Policy Info Banner */}
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2">
          <Sparkles className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-emerald-800">@inhatc.ac.kr</strong> 이메일로 가입 시 관리자 승인 대기 없이 즉시 <span className="font-bold text-emerald-700">자동 승인(ACTIVE)</span> 처리됩니다!
          </p>
        </div>

        {/* Error Alert */}
        {errorMsg && (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">희망 아이디</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="영문, 숫자 조합 4~20자"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">성명 (이름)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 홍길동"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">공식 이메일 주소</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@inhatc.ac.kr"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">비밀번호</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="비밀번호 입력"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">비밀번호 확인</label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="비밀번호 재입력"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-md shadow-sky-500/20 transition-all"
          >
            가입 신청하기 (승인 대기)
          </button>
        </form>

        <div className="pt-2 text-center text-xs">
          <Link href="/login" className="text-slate-500 hover:text-slate-800 inline-flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>이미 계정이 있으신가요? 로그인으로 돌아가기</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
