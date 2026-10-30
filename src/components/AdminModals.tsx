'use client';

import React, { useState } from 'react';
import { Category, PublicLink, SystemTreeNode, User, UserRole } from '@/lib/types';
import { StorageEngine } from '@/lib/storage';
import { X, UserPlus, FolderPlus, Link2, Layers, Key, Lock, Eye, EyeOff, Trash2 } from 'lucide-react';

interface InviteUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export function InviteUserModal({ isOpen, onClose, onSuccess }: InviteUserModalProps) {
  const [loginId, setLoginId] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('USER');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const existing = StorageEngine.findUserByLoginId(loginId.trim());
    if (existing) {
      alert('이미 등록된 아이디입니다.');
      return;
    }

    const users = StorageEngine.getUsers();
    const newUser: User = {
      user_id: `u-${Date.now()}`,
      login_id: loginId.trim(),
      name: name.trim(),
      email: email.trim(),
      password_hash: undefined, // 비밀번호 미설정
      role: role,
      status: 'INVITED', // INVITED 상태로 사전 등록
      created_at: new Date().toISOString(),
      approved_at: null,
    };

    StorageEngine.saveUsers([...users, newUser]);
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 rounded-xl text-sky-700">
              <UserPlus className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">사용자 사전 등록</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">로그인 아이디 (ID)</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="예: gildong_hong"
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
            <label className="text-xs font-semibold text-slate-700 block mb-1">이메일 주소</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hong@dept.ac.kr"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">시스템 권한</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-white"
            >
              <option value="USER">일반 사용자 (USER)</option>
              <option value="ADMIN">관리자 (ADMIN)</option>
            </select>
          </div>

          <div className="pt-2 text-[11px] text-slate-500 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
            💡 사전 등록된 계정은 비밀번호가 설정되지 않은 <strong>INVITED</strong> 상태로 등록되며, 사용자가 로그인 페이지의 <strong>[사전 등록 계정 최초 비밀번호 설정]</strong>을 통해 즉시 비밀번호를 생성하고 가입할 수 있습니다.
          </div>

          <div className="flex items-center justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs"
            >
              사전 등록 완료
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------

interface CategoryModalProps {
  isOpen: boolean;
  initialData?: Category | null;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: (categoryId: string) => void;
}

export function CategoryModal({
  isOpen,
  initialData,
  onClose,
  onSuccess,
  onDelete,
}: CategoryModalProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [iconName, setIconName] = useState(initialData?.icon_name || 'Folder');

  React.useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || '');
      setIconName(initialData?.icon_name || 'Folder');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const categories = StorageEngine.getCategories();

    if (initialData) {
      const updated = categories.map((cat) =>
        cat.category_id === initialData.category_id
          ? { ...cat, name: name.trim(), icon_name: iconName }
          : cat
      );
      StorageEngine.saveCategories(updated);
    } else {
      const newCat: Category = {
        category_id: `cat-${Date.now()}`,
        name: name.trim(),
        icon_name: iconName,
        order_index: categories.length + 1,
      };
      StorageEngine.saveCategories([...categories, newCat]);
    }

    onSuccess();
    onClose();
  };

  const handleDelete = () => {
    if (!initialData || !onDelete) return;
    if (confirm(`[${initialData.name}] 카테고리를 삭제하시겠습니까? 관련 링크가 함께 삭제될 수 있습니다.`)) {
      onDelete(initialData.category_id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 rounded-xl text-sky-700">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              {initialData ? '카테고리 수정' : '새 카테고리 추가'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">카테고리명</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 학사/행정, 대외기관"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">아이콘 선택</label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-white"
            >
              <option value="Folder">기본 폴더 (Folder)</option>
              <option value="GraduationCap">학사/교육 (GraduationCap)</option>
              <option value="Building">행정/기관 (Building)</option>
              <option value="Globe">대외/인터넷 (Globe)</option>
              <option value="Database">데이터/시스템 (Database)</option>
              <option value="Link2">링크 (Link2)</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-3">
            {initialData && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              >
                삭제
              </button>
            ) : <div></div>}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs"
              >
                {initialData ? '수정 완료' : '추가 등록'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------

interface PublicLinkModalProps {
  isOpen: boolean;
  initialData?: PublicLink | null;
  categories: Category[];
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: (linkId: string) => void;
}

export function PublicLinkModal({
  isOpen,
  initialData,
  categories,
  onClose,
  onSuccess,
  onDelete,
}: PublicLinkModalProps) {
  const [categoryId, setCategoryId] = useState(initialData?.category_id || (categories[0]?.category_id ?? ''));
  const [title, setTitle] = useState(initialData?.title || '');
  const [url, setUrl] = useState(initialData?.url || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const [ownerTag, setOwnerTag] = useState(initialData?.owner_tag || '공통');

  React.useEffect(() => {
    if (isOpen) {
      setCategoryId(initialData?.category_id || (categories[0]?.category_id ?? ''));
      setTitle(initialData?.title || '');
      setUrl(initialData?.url || '');
      setDescription(initialData?.description || '');
      setOwnerTag(initialData?.owner_tag || '공통');
    }
  }, [isOpen, initialData, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !url.trim() || !categoryId) return;

    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const links = StorageEngine.getPublicLinks();

    if (initialData) {
      const updated = links.map((l) =>
        l.link_id === initialData.link_id
          ? {
              ...l,
              category_id: categoryId,
              title: title.trim(),
              url: formattedUrl,
              description: description.trim(),
              owner_tag: ownerTag.trim(),
            }
          : l
      );
      StorageEngine.savePublicLinks(updated);
    } else {
      const newLink: PublicLink = {
        link_id: `link-${Date.now()}`,
        category_id: categoryId,
        title: title.trim(),
        url: formattedUrl,
        description: description.trim(),
        owner_tag: ownerTag.trim() || '공통',
        order_index: links.length + 1,
      };
      StorageEngine.savePublicLinks([...links, newLink]);
    }

    onSuccess();
    onClose();
  };

  const handleDelete = () => {
    if (!initialData || !onDelete) return;
    if (confirm(`[${initialData.title}] 링크를 삭제하시겠습니까?`)) {
      onDelete(initialData.link_id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 rounded-xl text-sky-700">
              <Link2 className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              {initialData ? '공용 링크 수정' : '새 공용 링크 추가'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">분류 카테고리</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-white"
              required
            >
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">링크 제목 (서비스명)</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 교육부 대국민 포털"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">접속 주소 (URL)</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.moe.go.kr"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">설명 (간략한 업무 용도)</label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="예: 정부 공문 및 지침 열람"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">담당 부서/태그</label>
            <input
              type="text"
              value={ownerTag}
              onChange={(e) => setOwnerTag(e.target.value)}
              placeholder="예: 기획처, 학사과, 공통"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div className="flex items-center justify-between pt-3">
            {initialData && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              >
                삭제
              </button>
            ) : <div></div>}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs"
              >
                {initialData ? '수정 완료' : '추가 등록'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------------------------------------

interface SystemTreeNodeModalProps {
  isOpen: boolean;
  mode?: 'ADD_FOLDER' | 'ADD_CHILD' | 'EDIT';
  parentId?: string | null;
  initialData?: SystemTreeNode | null;
  userId?: string;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: (nodeId: string) => void;
}

export function SystemTreeNodeModal({
  isOpen,
  mode = 'EDIT',
  parentId = null,
  initialData,
  userId,
  onClose,
  onSuccess,
  onDelete,
}: SystemTreeNodeModalProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [url, setUrl] = useState(initialData?.url || '');
  const [authId, setAuthId] = useState(initialData?.auth_id || '');
  const [authPassword, setAuthPassword] = useState(initialData?.auth_password || '');
  const [showAuthSection, setShowAuthSection] = useState(Boolean(initialData?.auth_id || initialData?.auth_password));
  const [showPasswordText, setShowPasswordText] = useState(false);

  // Reset values when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || '');
      setUrl(initialData?.url || '');
      setAuthId(initialData?.auth_id || '');
      setAuthPassword(initialData?.auth_password || '');
      setShowAuthSection(Boolean(initialData?.auth_id || initialData?.auth_password));
      setShowPasswordText(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isFolder = mode === 'ADD_FOLDER' || (mode === 'EDIT' && initialData ? initialData.url === null : false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tree = StorageEngine.getSystemTree(userId);

    const savedAuthId = !isFolder && authId.trim() ? authId.trim() : null;
    const savedAuthPassword = !isFolder && authPassword.trim() ? authPassword.trim() : null;

    if (mode === 'ADD_FOLDER') {
      const newFolder: SystemTreeNode = {
        node_id: `tree-${Date.now()}`,
        user_id: userId,
        parent_id: null,
        title: title.trim(),
        url: null,
        order_index: tree.length + 1,
        children: [],
      };
      tree.push(newFolder);
      StorageEngine.saveSystemTree(tree, userId);
    } else if (mode === 'ADD_CHILD' && parentId) {
      let formattedUrl: string | null = url.trim();
      if (formattedUrl && !formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = `https://${formattedUrl}`;
      }

      const newChild: SystemTreeNode = {
        node_id: `tree-${Date.now()}`,
        user_id: userId,
        parent_id: parentId,
        title: title.trim(),
        url: formattedUrl,
        order_index: Date.now(),
        auth_id: savedAuthId,
        auth_password: savedAuthPassword,
      };

      const addChildRecursive = (list: SystemTreeNode[]): boolean => {
        for (let i = 0; i < list.length; i++) {
          if (list[i].node_id === parentId) {
            if (!list[i].children) list[i].children = [];
            list[i].children!.push(newChild);
            return true;
          }
          if (list[i].children && addChildRecursive(list[i].children!)) return true;
        }
        return false;
      };

      addChildRecursive(tree);
      StorageEngine.saveSystemTree(tree, userId);
    } else if (mode === 'EDIT' && initialData) {
      let formattedUrl: string | null = url.trim();
      if (isFolder) {
        formattedUrl = null;
      } else if (formattedUrl && !formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
        formattedUrl = `https://${formattedUrl}`;
      }

      const updateRecursive = (list: SystemTreeNode[]): boolean => {
        for (let i = 0; i < list.length; i++) {
          if (list[i].node_id === initialData.node_id) {
            list[i] = {
              ...list[i],
              title: title.trim(),
              url: formattedUrl,
              auth_id: isFolder ? null : savedAuthId,
              auth_password: isFolder ? null : savedAuthPassword,
            };
            return true;
          }
          if (list[i].children && updateRecursive(list[i].children!)) return true;
        }
        return false;
      };

      updateRecursive(tree);
      StorageEngine.saveSystemTree(tree, userId);
    }

    onSuccess();
    onClose();
  };

  const handleDelete = () => {
    if (!initialData || !onDelete) return;
    if (confirm(`[${initialData.title}] 항목을 삭제하시겠습니까?`)) {
      onDelete(initialData.node_id);
      onClose();
    }
  };

  let modalTitle = '업무 시스템 항목 관리';
  if (mode === 'ADD_FOLDER') modalTitle = '새 최상위 카테고리/폴더 추가';
  else if (mode === 'ADD_CHILD') modalTitle = '하위 업무 시스템 링크 추가';
  else if (mode === 'EDIT') modalTitle = isFolder ? '업무 시스템 폴더 명칭 수정' : '업무 시스템 명칭 및 접속 주소 수정';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-sky-100 rounded-xl text-sky-700">
              <Layers className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">{modalTitle}</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} autoComplete="off" className="space-y-3.5">
          {/* Hidden inputs to prevent automatic browser credential autofill */}
          <input type="text" style={{ display: 'none' }} tabIndex={-1} autoComplete="off" />
          <input type="password" style={{ display: 'none' }} tabIndex={-1} autoComplete="new-password" />

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">
              {isFolder ? '카테고리/폴더 명칭' : '시스템 명칭 (이름)'}
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isFolder ? '예: 교무행정, 연구지원' : '예: 면접평가시스템, 입시종합정보시스템'}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          {!isFolder && (
            <div>
              <label className="text-xs font-semibold text-slate-700 block mb-1">접속 주소 (URL)</label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://interview-eval.dept.ac.kr"
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
                required
              />
            </div>
          )}

          {/* Login Credentials Section (ID & PW) */}
          {!isFolder && (
            <div className="pt-1">
              <button
                type="button"
                onClick={() => setShowAuthSection(!showAuthSection)}
                className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between border cursor-pointer ${
                  showAuthSection
                    ? 'bg-amber-50/90 border-amber-300 text-amber-900 shadow-xs'
                    : authId || authPassword
                    ? 'bg-amber-50/60 border-amber-200 text-amber-800'
                    : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Key className="w-4 h-4 text-amber-600" />
                  <span>로그인정보 (ID / 비밀번호)</span>
                  {(authId || authPassword) ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-amber-200 text-amber-900 font-extrabold">
                      설정됨
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-200/80 text-slate-600 font-semibold">
                      미설정 (초기상태)
                    </span>
                  )}
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {showAuthSection ? '닫기 ▲' : '설정하기 ▼'}
                </span>
              </button>

              {showAuthSection && (
                <div className="mt-2.5 p-3.5 bg-amber-50/40 rounded-xl border border-amber-200 space-y-3 animate-in fade-in duration-150">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-950 flex items-center gap-1.5">
                      <Lock className="w-3.5 h-3.5 text-amber-700" />
                      <span>업무 시스템 로그인 계정 관리</span>
                    </span>
                    {(authId || authPassword) ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAuthId('');
                          setAuthPassword('');
                        }}
                        className="text-[11px] font-bold text-rose-600 hover:text-rose-700 flex items-center gap-1 hover:underline cursor-pointer"
                        title="입력된 ID와 비밀번호를 모두 지우고 초기화합니다"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>초기화 (ID/PW 비우기)</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-medium">초기 상태 (비어 있음)</span>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        로그인 ID (계정)
                      </label>
                      <input
                        type="text"
                        name="auth_system_account_id_input"
                        autoComplete="off"
                        value={authId}
                        onChange={(e) => setAuthId(e.target.value)}
                        placeholder="예: admin01, user_id (미설정 시 비워두세요)"
                        className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                        로그인 비밀번호 (PW)
                      </label>
                      <div className="relative flex items-center">
                        <input
                          type={showPasswordText ? 'text' : 'password'}
                          name="auth_system_account_password_input"
                          autoComplete="new-password"
                          value={authPassword}
                          onChange={(e) => setAuthPassword(e.target.value)}
                          placeholder="로그인 비밀번호 입력 (미설정 시 비워두세요)"
                          className="w-full pl-3 pr-8 py-1.5 rounded-lg border border-slate-200 text-xs bg-white focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPasswordText(!showPasswordText)}
                          className="absolute right-2 text-slate-400 hover:text-slate-600 p-0.5"
                          title={showPasswordText ? '비밀번호 숨기기' : '비밀번호 보기'}
                        >
                          {showPasswordText ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 leading-tight">
                    * 저장된 ID/비밀번호는 My Workspace의 시스템 링크 옆 [🔑 로그인정보] 버튼을 통해 언제든지 확인 및 복사할 수 있습니다.
                  </p>
                </div>
              )}
            </div>
          )}

          <div className="flex items-center justify-between pt-3">
            {mode === 'EDIT' && initialData && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              >
                삭제
              </button>
            ) : <div></div>}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
              >
                취소
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-xs"
              >
                {mode === 'EDIT' ? '수정 완료' : '추가 등록'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
