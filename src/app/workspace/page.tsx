'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import TreeView from '@/components/TreeView';
import WorkspaceWidgets, { WorkspaceTabType } from '@/components/WorkspaceWidgets';
import { StorageEngine } from '@/lib/storage';
import { SystemTreeNode } from '@/lib/types';
import { 
  LayoutDashboard, 
  Lock, 
  Sparkles, 
  LogIn, 
  Pin, 
  Bookmark, 
  CheckSquare, 
  StickyNote, 
  FolderOpen 
} from 'lucide-react';
import Link from 'next/link';

export default function WorkspacePage() {
  const { currentUser } = useAuth();
  const [treeNodes, setTreeNodes] = useState<SystemTreeNode[]>([]);
  const [selectedCategoryNode, setSelectedCategoryNode] = useState<SystemTreeNode | null>(null);
  const [activeTab, setActiveTab] = useState<WorkspaceTabType>('PINNED');
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    if (!currentUser) return;
    const loadWorkspace = () => {
      const freshTree = StorageEngine.getSystemTree(currentUser.user_id);
      setTreeNodes(freshTree);
      if (freshTree.length === 0) {
        setSelectedCategoryNode(null);
        setActiveTab((prev) => (prev === 'CATEGORY_INSPECTOR' ? 'PINNED' : prev));
      } else if (!selectedCategoryNode) {
        setSelectedCategoryNode(freshTree[0]);
      }
    };

    loadWorkspace();

    // Sync fresh data from DB3 server
    StorageEngine.syncFromDb3().then(() => {
      loadWorkspace();
    });

    const handleDataSynced = () => {
      loadWorkspace();
    };

    window.addEventListener('portal_data_synced', handleDataSynced);
    return () => {
      window.removeEventListener('portal_data_synced', handleDataSynced);
    };
  }, [currentUser, refreshKey]);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  const handleSelectNode = (node: SystemTreeNode) => {
    setSelectedCategoryNode(node);
    setActiveTab('CATEGORY_INSPECTOR');
  };

  const bookmarks = currentUser ? StorageEngine.getUserBookmarks(currentUser.user_id) : [];
  const pinnedCount = bookmarks.filter((b) => b.is_pinned).length;
  const unpinnedCount = bookmarks.filter((b) => !b.is_pinned).length;
  const todos = currentUser ? StorageEngine.getUserTodos(currentUser.user_id) : [];
  const todoCount = todos.filter((t) => !t.completed).length;
  const notes = currentUser ? StorageEngine.getUserNotes(currentUser.user_id) : [];
  const noteCount = notes.length;

  if (!currentUser || currentUser.status !== 'ACTIVE') {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-4">
          <div className="w-14 h-14 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-600">
            <Lock className="w-7 h-7" />
          </div>

          <h1 className="text-xl font-bold text-slate-900">
            {currentUser?.status === 'INVITED'
              ? '사전 등록 계정 비밀번호 설정이 필요합니다'
              : currentUser?.status === 'PENDING'
              ? '관리자 가입 승인 대기 중입니다'
              : '로그인이 필요한 개인 업무 영역입니다'}
          </h1>

          <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
            {currentUser?.status === 'INVITED' ? (
              <>사전 등록(INVITED) 계정입니다. 아래 최초 비밀번호 설정 페이지로 이동하여 비밀번호를 생성하면 즉시 이용하실 수 있습니다.</>
            ) : currentUser?.status === 'PENDING' ? (
              <>신규 가입(PENDING) 신청 상태입니다. 관리자 승인(ACTIVE)이 완료된 후 My Workspace를 이용해 주세요.</>
            ) : (
              <>My Workspace는 로그인 사용자(ACTIVE) 전용 공간입니다. 트리 구조 업무 시스템, 핀 고정, My 즐겨찾기 및 퀵 메모 기능을 이용하려면 로그인해 주세요.</>
            )}
          </p>

          <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
            {currentUser?.status === 'INVITED' ? (
              <Link
                href="/set-password"
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 shadow-md shadow-amber-500/20"
              >
                최초 비밀번호 설정 페이지로 이동
              </Link>
            ) : (
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-md shadow-sky-500/20 inline-flex items-center gap-1.5"
              >
                <LogIn className="w-4 h-4" />
                <span>로그인하기</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      
      {/* Header Banner with Integrated Navigation Tabs Frame (50% larger menus) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3.5 bg-sky-100 rounded-2xl text-sky-700 shadow-xs">
              <LayoutDashboard className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-black text-slate-900">My Workspace (개인 업무 포털)</h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-sky-100 text-sky-800 border border-sky-200">
                  ID: {currentUser.login_id}
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                  ACTIVE
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                반갑습니다, <strong className="text-slate-900">{currentUser.name}</strong> 님! [ID: {currentUser.login_id}] 전용 독립 업무 공간입니다.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-50 px-4 py-2.5 rounded-2xl border border-slate-200">
            <Sparkles className="w-4 h-4 text-sky-600" />
            <span>가입 ID별 독립 데이터 분리 관리 중</span>
          </div>
        </div>

        {/* Integrated Tabs Bar inside Header Frame (50% larger tabs) */}
        <div className="pt-4 border-t border-slate-100 flex items-center gap-2 overflow-x-auto scrollbar-none">
          <button
            onClick={() => setActiveTab('PINNED')}
            className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
              activeTab === 'PINNED'
                ? 'bg-amber-500 text-white shadow-md ring-2 ring-amber-400/40'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/90'
            }`}
          >
            <Pin className="w-4.5 h-4.5 fill-current" />
            <span>상단 핀 고정</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/25 text-current font-black">
              {pinnedCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('BOOKMARKS')}
            className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
              activeTab === 'BOOKMARKS'
                ? 'bg-sky-600 text-white shadow-md ring-2 ring-sky-400/40'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/90'
            }`}
          >
            <Bookmark className="w-4.5 h-4.5 fill-current" />
            <span>My 즐겨찾기</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/25 text-current font-black">
              {unpinnedCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('TODOS')}
            className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
              activeTab === 'TODOS'
                ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-400/40'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/90'
            }`}
          >
            <CheckSquare className="w-4.5 h-4.5" />
            <span>To-Do 체크리스트</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/25 text-current font-black">
              {todoCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('NOTES')}
            className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
              activeTab === 'NOTES'
                ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/40'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200/90'
            }`}
          >
            <StickyNote className="w-4.5 h-4.5" />
            <span>업무 메모</span>
            <span className="px-2 py-0.5 rounded-full text-xs bg-white/25 text-current font-black">
              {noteCount}
            </span>
          </button>

          {selectedCategoryNode && (
            <button
              onClick={() => setActiveTab('CATEGORY_INSPECTOR')}
              className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs animate-in fade-in duration-150 ${
                activeTab === 'CATEGORY_INSPECTOR'
                  ? 'bg-purple-600 text-white shadow-md ring-2 ring-purple-400/40'
                  : 'bg-purple-50 text-purple-800 hover:bg-purple-100 border border-purple-200'
              }`}
            >
              <FolderOpen className="w-4.5 h-4.5" />
              <span className="max-w-[140px] truncate">{selectedCategoryNode.title}</span>
              <span className="px-2 py-0.5 rounded-full text-xs bg-white/25 text-current font-black">
                2뎁스
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Main Grid: Left Tree View, Right Personal Widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Tree View System Navigator (7 cols) */}
        <div className="lg:col-span-7">
          <TreeView
            nodes={treeNodes}
            selectedNodeId={selectedCategoryNode?.node_id}
            onSelectCategoryNode={handleSelectNode}
            onPinAdded={handleRefresh}
            onTreeUpdated={handleRefresh}
          />
        </div>

        {/* Right Column: Active Widget / Inspector Panel (5 cols) */}
        <div className="lg:col-span-5">
          <WorkspaceWidgets
            activeTab={activeTab}
            selectedNode={selectedCategoryNode}
            onDataChanged={handleRefresh}
          />
        </div>

      </div>

    </div>
  );
}
