'use client';

import React, { useState } from 'react';
import { Category, PublicLink, SystemTreeNode, User, UserRole } from '@/lib/types';
import { StorageEngine } from '@/lib/storage';
import { X, UserPlus, FolderPlus, Link2, Layers, ShieldAlert } from 'lucide-react';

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

    users.push(newUser);
    StorageEngine.saveUsers(users);

    alert(`[${loginId}] 계정이 [${role === 'ADMIN' ? '관리자(ADMIN)' : '일반(USER)'}] 권한으로 사전 등록(INVITED) 되었습니다. 사용자에게 '/set-password' 메뉴에서 최초 비밀번호를 설정하도록 안내해 주세요.`);
    setLoginId('');
    setName('');
    setEmail('');
    setRole('USER');
    onSuccess();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
              <UserPlus className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">사전 ID 등록 (INVITED)</h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-500 mb-4 leading-relaxed">
          관리자가 사전에 교직원 ID 및 이메일을 생성합니다. 등록된 사용자는 로그인 화면 또는 최초 비밀번호 설정 메뉴에서 본인 인증 후 비밀번호를 직접 등록할 수 있습니다.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">사용자 로그인 ID</label>
            <input
              type="text"
              value={loginId}
              onChange={(e) => setLoginId(e.target.value)}
              placeholder="예: invited_user"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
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
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">이메일 주소</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="invited@dept.ac.kr"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">부여할 계정 권한</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 bg-white font-medium text-slate-800"
            >
              <option value="USER">👤 일반 사용자 권한 (USER)</option>
              <option value="ADMIN">🛡️ 최고 관리자 권한 (ADMIN)</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              취소
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-xs"
            >
              사전 등록 등록하기
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PublicLinkModalProps {
  isOpen: boolean;
  categories: Category[];
  initialData?: PublicLink | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function PublicLinkModal({ isOpen, categories, initialData, onClose, onSuccess }: PublicLinkModalProps) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [url, setUrl] = useState(initialData?.url || '');
  const [categoryId, setCategoryId] = useState(initialData?.category_id || (categories[0]?.category_id || ''));
  const [description, setDescription] = useState(initialData?.description || '');
  const [ownerTag, setOwnerTag] = useState(initialData?.owner_tag || '');

  React.useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || '');
      setUrl(initialData?.url || '');
      setCategoryId(initialData?.category_id || (categories[0]?.category_id || ''));
      setDescription(initialData?.description || '');
      setOwnerTag(initialData?.owner_tag || '');
    }
  }, [isOpen, initialData, categories]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const links = StorageEngine.getPublicLinks();

    let formattedUrl = url.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    if (initialData) {
      const index = links.findIndex((l) => l.link_id === initialData.link_id);
      if (index >= 0) {
        links[index] = {
          ...links[index],
          title: title.trim(),
          url: formattedUrl,
          category_id: categoryId,
          description: description.trim(),
          owner_tag: ownerTag.trim(),
        };
      }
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
      links.push(newLink);
    }

    StorageEngine.savePublicLinks(links);
    onSuccess();
    onClose();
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
              {initialData ? '포틀릿 링크 수정' : '신규 포틀릿 링크 추가'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">카테고리 선택</label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-white"
            >
              {categories.map((c) => (
                <option key={c.category_id} value={c.category_id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">사이트명</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: 진학사 어플라이"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">URL 주소</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.jinhakapply.com"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">한 줄 설명</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="원서 접수 및 입시 지원 모니터링"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
              rows={2}
            ></textarea>
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">담당자 / 관리 부서 태그</label>
            <input
              type="text"
              value={ownerTag}
              onChange={(e) => setOwnerTag(e.target.value)}
              placeholder="예: 입학처, 교무팀, 정보전산원"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3">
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
              {initialData ? '수정 완료' : '포틀릿 등록하기'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CategoryModalProps {
  isOpen: boolean;
  initialData?: Category | null;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: (categoryId: string) => void;
}

export function CategoryModal({ isOpen, initialData, onClose, onSuccess, onDelete }: CategoryModalProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [iconName, setIconName] = useState(initialData?.icon_name || 'Globe');

  React.useEffect(() => {
    if (isOpen) {
      setName(initialData?.name || '');
      setIconName(initialData?.icon_name || 'Globe');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const categories = StorageEngine.getCategories();

    if (initialData) {
      const idx = categories.findIndex((c) => c.category_id === initialData.category_id);
      if (idx >= 0) {
        categories[idx] = {
          ...categories[idx],
          name: name.trim(),
          icon_name: iconName,
        };
      }
    } else {
      categories.push({
        category_id: `cat-${Date.now()}`,
        name: name.trim(),
        icon_name: iconName,
        order_index: categories.length + 1,
      });
    }

    StorageEngine.saveCategories(categories);
    onSuccess();
    onClose();
  };

  const handleDelete = () => {
    if (!initialData || !onDelete) return;
    if (confirm(`[${initialData.name}] 카테고리를 삭제하시겠습니까? 소속된 포틀릿 링크도 함께 삭제될 수 있습니다.`)) {
      onDelete(initialData.category_id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 rounded-xl text-indigo-700">
              <FolderPlus className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">
              {initialData ? '카테고리 명칭 및 아이콘 수정' : '신규 카테고리 추가'}
            </h3>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">카테고리 명칭 (이름)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="예: 대외기관, 학사시스템, 행정포털, 부서업무지원"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-slate-700 block mb-1">카테고리 아이콘</label>
            <select
              value={iconName}
              onChange={(e) => setIconName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white"
            >
              <option value="Globe">🌐 Globe (대외기관)</option>
              <option value="GraduationCap">🎓 GraduationCap (학사/교육)</option>
              <option value="Briefcase">💼 Briefcase (행정/업무)</option>
              <option value="Layers">🥞 Layers (공통/지원)</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-3">
            {initialData && onDelete ? (
              <button
                type="button"
                onClick={handleDelete}
                className="px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 rounded-xl transition-colors"
              >
                카테고리 삭제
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
                className="px-4 py-2 text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-xs"
              >
                {initialData ? '명칭 수정 완료' : '카테고리 추가'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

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

  // Reset values when modal opens
  React.useEffect(() => {
    if (isOpen) {
      setTitle(initialData?.title || '');
      setUrl(initialData?.url || '');
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const isFolder = mode === 'ADD_FOLDER' || (mode === 'EDIT' && initialData ? initialData.url === null : false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const tree = StorageEngine.getSystemTree(userId);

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
      <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95 duration-150">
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

        <form onSubmit={handleSubmit} className="space-y-3.5">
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
