'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { StorageEngine } from '@/lib/storage';
import { User, UserRole, UserStatus, SystemTreeNode, Category } from '@/lib/types';
import { InviteUserModal, CategoryModal, SystemTreeNodeModal } from '@/components/AdminModals';
import { 
  ShieldAlert, 
  Users, 
  UserCheck, 
  UserX, 
  UserPlus, 
  Lock, 
  Unlock, 
  Layers, 
  FolderPlus, 
  Plus, 
  Trash2, 
  Pencil, 
  Check, 
  X,
  Search,
  FolderCog,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import Link from 'next/link';

export default function AdminPage() {
  const { currentUser, refreshUsers } = useAuth();
  const [users, setUsers] = useState<User[]>([]);
  const [treeNodes, setTreeNodes] = useState<SystemTreeNode[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeTab, setActiveTab] = useState<'USERS' | 'CATEGORIES' | 'TREE'>('USERS');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Modals state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const [isTreeNodeModalOpen, setIsTreeNodeModalOpen] = useState(false);
  const [editingTreeNode, setEditingTreeNode] = useState<SystemTreeNode | null>(null);

  // Form states for tree node creation
  const [newFolderTitle, setNewFolderTitle] = useState('');
  const [selectedParentId, setSelectedParentId] = useState<string>('');
  const [newLinkTitle, setNewLinkTitle] = useState('');
  const [newLinkUrl, setNewLinkUrl] = useState('');

  useEffect(() => {
    loadAdminData();

    // Sync fresh data from DB3 server
    StorageEngine.syncFromDb3().then(() => {
      loadAdminData();
    });

    const handleDataSynced = () => {
      loadAdminData();
    };

    window.addEventListener('portal_data_synced', handleDataSynced);
    return () => {
      window.removeEventListener('portal_data_synced', handleDataSynced);
    };
  }, []);

  const loadAdminData = () => {
    setUsers(StorageEngine.getUsers());
    setTreeNodes(StorageEngine.getSystemTree());
    setCategories(StorageEngine.getCategories());
  };

  const handleReorderCategory = (categoryId: string, direction: 'UP' | 'DOWN') => {
    StorageEngine.reorderCategories(categoryId, direction);
    loadAdminData();
  };

  const handleReorderTree = (nodeId: string, direction: 'UP' | 'DOWN') => {
    StorageEngine.reorderSystemTree(nodeId, direction);
    loadAdminData();
  };

  // User Actions
  const handleApproveUser = (userId: string, targetRole: UserRole = 'USER') => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex((u) => u.user_id === userId);
    if (idx >= 0) {
      list[idx].status = 'ACTIVE';
      list[idx].role = targetRole;
      list[idx].approved_at = new Date().toISOString();
      StorageEngine.saveUsers(list);
      loadAdminData();
      alert(`[${list[idx].login_id}] 계정이 [${targetRole === 'ADMIN' ? '🛡️ 최고관리자(ADMIN)' : '👤 일반사용자(USER)'}] 권한으로 정상 승인(ACTIVE) 처리되었습니다.`);
    }
  };

  const handleRejectUser = (userId: string) => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex((u) => u.user_id === userId);
    if (idx >= 0) {
      list[idx].status = 'REJECTED';
      StorageEngine.saveUsers(list);
      loadAdminData();
    }
  };

  const handleBlockUser = (userId: string) => {
    if (!confirm('이 계정을 차단(BLOCKED)하시겠습니까? 차단 시 로그인이 불가능해집니다.')) return;
    const list = StorageEngine.getUsers();
    const idx = list.findIndex((u) => u.user_id === userId);
    if (idx >= 0) {
      list[idx].status = 'BLOCKED';
      StorageEngine.saveUsers(list);
      loadAdminData();
    }
  };

  const handleUnblockUser = (userId: string) => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex((u) => u.user_id === userId);
    if (idx >= 0) {
      list[idx].status = 'ACTIVE';
      StorageEngine.saveUsers(list);
      loadAdminData();
    }
  };

  const handleChangeRole = (userId: string, newRole: UserRole) => {
    const list = StorageEngine.getUsers();
    const idx = list.findIndex((u) => u.user_id === userId);
    if (idx >= 0) {
      list[idx].role = newRole;
      StorageEngine.saveUsers(list);
      loadAdminData();
    }
  };

  const handleDeleteUser = (userId: string) => {
    if (!confirm('정말 이 계정 항목을 영구 삭제하시겠습니까?')) return;
    const list = StorageEngine.getUsers().filter((u) => u.user_id !== userId);
    StorageEngine.saveUsers(list);
    loadAdminData();
  };

  // System Tree Admin Actions
  const handleAddTopFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderTitle.trim()) return;

    const tree = StorageEngine.getSystemTree();
    const newFolder: SystemTreeNode = {
      node_id: `tree-${Date.now()}`,
      parent_id: null,
      title: newFolderTitle.trim(),
      url: null,
      order_index: tree.length + 1,
      children: [],
    };
    tree.push(newFolder);
    StorageEngine.saveSystemTree(tree);
    setNewFolderTitle('');
    loadAdminData();
  };

  const handleAddChildLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedParentId || !newLinkTitle.trim() || !newLinkUrl.trim()) return;

    let formattedUrl = newLinkUrl.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const tree = StorageEngine.getSystemTree();

    const addRecursive = (list: SystemTreeNode[]): boolean => {
      for (const node of list) {
        if (node.node_id === selectedParentId) {
          if (!node.children) node.children = [];
          node.children.push({
            node_id: `tree-${Date.now()}`,
            parent_id: node.node_id,
            title: newLinkTitle.trim(),
            url: formattedUrl,
            order_index: node.children.length + 1,
          });
          return true;
        }
        if (node.children && addRecursive(node.children)) return true;
      }
      return false;
    };

    addRecursive(tree);
    StorageEngine.saveSystemTree(tree);
    setNewLinkTitle('');
    setNewLinkUrl('');
    loadAdminData();
  };

  const handleDeleteTreeNode = (nodeId: string) => {
    if (!confirm('해당 노드(폴더/링크)를 삭제하시겠습니까?')) return;
    const tree = StorageEngine.getSystemTree();

    const deleteRecursive = (list: SystemTreeNode[]): SystemTreeNode[] => {
      return list
        .filter((n) => n.node_id !== nodeId)
        .map((n) => ({
          ...n,
          children: n.children ? deleteRecursive(n.children) : [],
        }));
    };

    const updatedTree = deleteRecursive(tree);
    StorageEngine.saveSystemTree(updatedTree);
    loadAdminData();
  };

  if (!currentUser || currentUser.role !== 'ADMIN') {
    return (
      <div className="max-w-md mx-auto py-12 text-center space-y-4 bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
        <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">관리자 전용 접근 제한</h1>
        <p className="text-xs text-slate-500">
          관리자(ADMIN) 권한이 있는 계정으로 로그인해야 관리자 센터에 접근할 수 있습니다.
        </p>
        <div className="pt-2">
          <Link
            href="/"
            className="inline-flex items-center px-4 py-2 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700"
          >
            메인 페이지로 이동
          </Link>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (statusFilter === 'ALL') return true;
    return u.status === statusFilter;
  });

  const pendingCount = users.filter((u) => u.status === 'PENDING').length;

  return (
    <div className="space-y-6">
      
      {/* Header (50% larger) */}
      <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="p-3.5 bg-indigo-100 rounded-2xl text-indigo-700 shadow-xs">
            <ShieldAlert className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900">부서 관리자 대시보드</h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                ADMIN CENTER
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              이중 회원 승인/사전등록 관리, 계정 상태 통제 및 업무 시스템 트리 메뉴를 총괄 관리합니다.
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsInviteModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 shadow-md transition-all"
        >
          <UserPlus className="w-5 h-5" />
          <span>사전 ID 등록 (INVITED)</span>
        </button>
      </div>

      {/* Admin Tabs (50% larger) */}
      <div className="flex items-center gap-2.5 border-b border-slate-200 pb-3 overflow-x-auto scrollbar-none">
        <button
          onClick={() => setActiveTab('USERS')}
          className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
            activeTab === 'USERS'
              ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/40'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Users className="w-5 h-5" />
          <span>회원 관리 &amp; 가입 승인</span>
          {pendingCount > 0 && (
            <span className="bg-rose-500 text-white text-xs font-black px-2 py-0.5 rounded-full animate-bounce">
              {pendingCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('CATEGORIES')}
          className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
            activeTab === 'CATEGORIES'
              ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/40'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <FolderCog className="w-5 h-5" />
          <span>공용 포틀릿 카테고리 명칭 관리</span>
        </button>

        <button
          onClick={() => setActiveTab('TREE')}
          className={`px-5 py-3 rounded-2xl text-sm sm:text-base font-extrabold transition-all flex items-center gap-2 whitespace-nowrap shadow-xs ${
            activeTab === 'TREE'
              ? 'bg-indigo-600 text-white shadow-md ring-2 ring-indigo-400/40'
              : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <Layers className="w-5 h-5" />
          <span>업무 시스템 트리 메뉴 관리</span>
        </button>
      </div>

      {/* Tab 1: User Management */}
      {activeTab === 'USERS' && (
        <div className="space-y-4">
          
          {/* Status Filter Buttons */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {['ALL', 'PENDING', 'INVITED', 'ACTIVE', 'BLOCKED', 'REJECTED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-slate-900 text-white'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                {st === 'ALL' ? '전체 계정' : st}
                <span className="ml-1 text-[10px] opacity-75">
                  ({st === 'ALL' ? users.length : users.filter((u) => u.status === st).length})
                </span>
              </button>
            ))}
          </div>

          {/* Users Table */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider">
                    <th className="py-3.5 px-4">사용자 ID</th>
                    <th className="py-3.5 px-4">성명</th>
                    <th className="py-3.5 px-4">이메일</th>
                    <th className="py-3.5 px-4">권한</th>
                    <th className="py-3.5 px-4">계정 상태</th>
                    <th className="py-3.5 px-4">가입일시</th>
                    <th className="py-3.5 px-4 text-right">관리 조치</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((user) => (
                    <tr key={user.user_id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900">{user.login_id}</td>
                      <td className="py-3 px-4 text-slate-800">{user.name}</td>
                      <td className="py-3 px-4 text-slate-600">{user.email}</td>
                      <td className="py-3 px-4">
                        <select
                          value={user.role}
                          onChange={(e) => handleChangeRole(user.user_id, e.target.value as UserRole)}
                          className={`px-2 py-1 rounded border text-xs font-bold ${
                            user.role === 'ADMIN'
                              ? 'bg-indigo-50 border-indigo-300 text-indigo-800'
                              : 'bg-white border-slate-200 text-slate-700'
                          }`}
                        >
                          <option value="USER">USER (일반)</option>
                          <option value="ADMIN">🛡️ ADMIN (관리자)</option>
                        </select>
                      </td>
                      <td className="py-3 px-4">
                        {user.status === 'ACTIVE' && (
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full font-bold ${
                            user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-900 border border-indigo-200' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {user.role === 'ADMIN' ? '🛡️ ACTIVE (관리자)' : 'ACTIVE'}
                          </span>
                        )}
                        {user.status === 'PENDING' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold bg-orange-100 text-orange-800">
                            PENDING (승인대기)
                          </span>
                        )}
                        {user.status === 'INVITED' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800">
                            INVITED (사전등록)
                          </span>
                        )}
                        {user.status === 'BLOCKED' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800">
                            BLOCKED
                          </span>
                        )}
                        {user.status === 'REJECTED' && (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full font-bold bg-slate-100 text-slate-600">
                            REJECTED
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {new Date(user.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {user.status === 'PENDING' && (
                            <>
                              <button
                                onClick={() => handleApproveUser(user.user_id, 'USER')}
                                className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-[11px] shadow-xs"
                                title="일반 사용자(USER) 권한으로 승인"
                              >
                                일반 승인
                              </button>
                              <button
                                onClick={() => handleApproveUser(user.user_id, 'ADMIN')}
                                className="px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-[11px] shadow-xs flex items-center gap-1"
                                title="최고 관리자(ADMIN) 권한으로 승인"
                              >
                                <ShieldAlert className="w-3 h-3" />
                                <span>관리자급 승인</span>
                              </button>
                              <button
                                onClick={() => handleRejectUser(user.user_id)}
                                className="px-2.5 py-1 rounded bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold text-[11px]"
                              >
                                반려
                              </button>
                            </>
                          )}

                          {user.status === 'ACTIVE' && user.role !== 'ADMIN' && (
                            <button
                              onClick={() => handleBlockUser(user.user_id)}
                              className="px-2.5 py-1 rounded bg-rose-100 hover:bg-rose-200 text-rose-700 font-semibold text-[11px]"
                            >
                              차단
                            </button>
                          )}

                          {user.status === 'BLOCKED' && (
                            <button
                              onClick={() => handleUnblockUser(user.user_id)}
                              className="px-2.5 py-1 rounded bg-sky-100 hover:bg-sky-200 text-sky-700 font-semibold text-[11px]"
                            >
                              차단 해제
                            </button>
                          )}

                          <button
                            onClick={() => handleDeleteUser(user.user_id)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded hover:bg-rose-50"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: System Tree Administration */}
      {activeTab === 'TREE' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Add Folder & Link Controls (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Form 1: Add Top Folder */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <FolderPlus className="w-4 h-4 text-indigo-600" />
                <span>최상위 카테고리/폴더 추가</span>
              </h3>
              <form onSubmit={handleAddTopFolder} className="space-y-2">
                <input
                  type="text"
                  value={newFolderTitle}
                  onChange={(e) => setNewFolderTitle(e.target.value)}
                  placeholder="예: 입학전형, 학생지원"
                  className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-indigo-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700"
                >
                  최상위 폴더 추가
                </button>
              </form>
            </div>

            {/* Form 2: Add Sub Link to Folder */}
            <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                <Plus className="w-4 h-4 text-sky-600" />
                <span>하위 업무 시스템 링크 추가</span>
              </h3>
              <form onSubmit={handleAddChildLink} className="space-y-2.5">
                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">상위 폴더 선택</label>
                  <select
                    value={selectedParentId}
                    onChange={(e) => setSelectedParentId(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white"
                    required
                  >
                    <option value="">-- 폴더 선택 --</option>
                    {treeNodes.map((folder) => (
                      <option key={folder.node_id} value={folder.node_id}>
                        📂 {folder.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">시스템명</label>
                  <input
                    type="text"
                    value={newLinkTitle}
                    onChange={(e) => setNewLinkTitle(e.target.value)}
                    placeholder="예: 면접평가시스템"
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-sky-500"
                    required
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-600 block mb-1">URL 주소</label>
                  <input
                    type="text"
                    value={newLinkUrl}
                    onChange={(e) => setNewLinkUrl(e.target.value)}
                    placeholder="https://interview-eval.dept.ac.kr"
                    className="w-full px-3 py-1.5 rounded-xl border border-slate-200 text-xs focus:ring-1 focus:ring-sky-500"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700"
                >
                  하위 시스템 등록
                </button>
              </form>
            </div>

          </div>

          {/* Tree Structure Preview & Delete (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-base">현재 등록된 트리 구조 목록</h3>
            <div className="space-y-3">
              {treeNodes.map((folder) => (
                <div key={folder.node_id} className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between font-bold text-slate-900 text-sm">
                    <span className="flex items-center gap-1.5">
                      <span>📂 {folder.title}</span>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => handleReorderTree(folder.node_id, 'UP')}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                        title="위로 이동"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleReorderTree(folder.node_id, 'DOWN')}
                        className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                        title="아래로 이동"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingTreeNode(folder);
                          setIsTreeNodeModalOpen(true);
                        }}
                        className="p-1 text-slate-400 hover:text-sky-600 rounded transition-colors"
                        title="폴더 명칭 수정"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteTreeNode(folder.node_id)}
                        className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                        title="폴더 삭제"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {folder.children && folder.children.length > 0 && (
                    <div className="pl-4 space-y-1 border-l-2 border-slate-200">
                      {folder.children.map((child) => (
                        <div key={child.node_id} className="flex items-center justify-between text-xs text-slate-700 bg-white p-2 rounded-lg border border-slate-100">
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="font-medium">{child.title}</span>
                            <span className="text-[10px] text-slate-400 truncate max-w-xs">{child.url}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleReorderTree(child.node_id, 'UP')}
                              className="p-0.5 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                              title="위로 이동"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleReorderTree(child.node_id, 'DOWN')}
                              className="p-0.5 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                              title="아래로 이동"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTreeNode(child);
                                setIsTreeNodeModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-sky-600 rounded transition-colors"
                              title="시스템 명칭/URL 수정"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteTreeNode(child.node_id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                              title="삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* Tab 2: Category Management */}
      {activeTab === 'CATEGORIES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div>
              <h3 className="font-bold text-slate-900 text-base">공용 포틀릿 카테고리 명칭 및 순서 관리</h3>
              <p className="text-xs text-slate-500">
                대외기관, 학사시스템, 행정포털, 부서업무지원 등 카테고리 이름을 변경하거나 ⬆️ ⬇️ 버튼으로 순서를 변경할 수 있습니다.
              </p>
            </div>
            <button
              onClick={() => {
                setEditingCategory(null);
                setIsCategoryModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
            >
              <Plus className="w-4 h-4" />
              <span>새 카테고리 추가</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat) => {
              const linksCount = StorageEngine.getPublicLinks().filter((l) => l.category_id === cat.category_id).length;
              return (
                <div
                  key={cat.category_id}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between hover:border-indigo-300 transition-colors"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-slate-900 text-base">{cat.name}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        {linksCount}개 포틀릿
                      </span>
                    </div>
                    <p className="text-xs text-slate-400">아이콘 타입: {cat.icon_name || 'Layers'}</p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleReorderCategory(cat.category_id, 'UP')}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      title="위로(앞으로) 순서 이동"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleReorderCategory(cat.category_id, 'DOWN')}
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                      title="아래로(뒤로) 순서 이동"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingCategory(cat);
                        setIsCategoryModalOpen(true);
                      }}
                      className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors flex items-center gap-1"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>명칭 수정</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Invite User Modal */}
      <InviteUserModal
        isOpen={isInviteModalOpen}
        onClose={() => setIsInviteModalOpen(false)}
        onSuccess={loadAdminData}
      />

      {/* Category Edit Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        initialData={editingCategory}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={loadAdminData}
        onDelete={(categoryId) => {
          const cats = StorageEngine.getCategories().filter((c) => c.category_id !== categoryId);
          const links = StorageEngine.getPublicLinks().filter((l) => l.category_id !== categoryId);
          StorageEngine.saveCategories(cats);
          StorageEngine.savePublicLinks(links);
          loadAdminData();
        }}
      />

      {/* System Tree Node Edit Modal */}
      <SystemTreeNodeModal
        isOpen={isTreeNodeModalOpen}
        initialData={editingTreeNode}
        onClose={() => setIsTreeNodeModalOpen(false)}
        onSuccess={loadAdminData}
        onDelete={(nodeId) => {
          handleDeleteTreeNode(nodeId);
          setIsTreeNodeModalOpen(false);
        }}
      />

    </div>
  );
}
