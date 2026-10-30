'use client';

import React, { useState, useEffect } from 'react';
import { UserBookmark, UserTodo, UserNote, SystemTreeNode } from '@/lib/types';
import { 
  Pin, 
  Bookmark, 
  Plus, 
  Trash2, 
  ExternalLink, 
  CheckSquare, 
  Square, 
  StickyNote, 
  Save, 
  CheckCircle2, 
  Pencil, 
  X, 
  ListTodo, 
  FolderOpen, 
  ArrowUp, 
  ArrowDown, 
  Sparkles, 
  Layers,
  Search,
  Calendar,
  Clock,
  Copy,
  Check,
  RotateCcw,
  FileText,
  Maximize2,
  Key,
  Lock
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StorageEngine } from '@/lib/storage';
import { SystemTreeNodeModal } from '@/components/AdminModals';

export type WorkspaceTabType = 'PINNED' | 'BOOKMARKS' | 'TODOS' | 'NOTES' | 'CATEGORY_INSPECTOR';

interface WorkspaceWidgetsProps {
  activeTab?: WorkspaceTabType;
  selectedNode?: SystemTreeNode | null;
  onDataChanged?: () => void;
}

export default function WorkspaceWidgets({
  activeTab = 'PINNED',
  selectedNode,
  onDataChanged,
}: WorkspaceWidgetsProps) {
  const { currentUser } = useAuth();

  // Bookmark State
  const [bookmarks, setBookmarks] = useState<UserBookmark[]>([]);
  const [newTitle, setNewTitle] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [isAddingBookmark, setIsAddingBookmark] = useState(false);
  const [editingBookmark, setEditingBookmark] = useState<UserBookmark | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editUrl, setEditUrl] = useState('');

  // To-Do Checklist State
  const [todos, setTodos] = useState<UserTodo[]>([]);
  const [newTodoText, setNewTodoText] = useState('');
  const [editingTodoId, setEditingTodoId] = useState<string | null>(null);
  const [editingTodoText, setEditingTodoText] = useState('');

  // User Notes (Memos) State
  const [notes, setNotes] = useState<UserNote[]>([]);
  const [newNoteContent, setNewNoteContent] = useState('');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [dateQuickFilter, setDateQuickFilter] = useState<'ALL' | 'TODAY' | 'WEEK'>('ALL');
  const [noteCategoryFilter, setNoteCategoryFilter] = useState<'ALL' | 'CURRENT' | 'GENERAL' | string>('ALL');
  const [assignToCurrentNode, setAssignToCurrentNode] = useState(true);
  const [selectedNoteForDetail, setSelectedNoteForDetail] = useState<UserNote | null>(null);
  const [editingNoteInModal, setEditingNoteInModal] = useState<UserNote | null>(null);
  const [editModalContent, setEditModalContent] = useState('');
  const [editModalNodeId, setEditModalNodeId] = useState<string | null>(null);
  const [editModalNodeTitle, setEditModalNodeTitle] = useState<string | null>(null);
  const [copiedNoteId, setCopiedNoteId] = useState<string | null>(null);
  const [isNoteRegisteredSuccess, setIsNoteRegisteredSuccess] = useState(false);

  // 2-depth Sub-item Edit State for selected category
  const [editingSubNode, setEditingSubNode] = useState<SystemTreeNode | null>(null);
  const [editSubTitle, setEditSubTitle] = useState('');
  const [editSubUrl, setEditSubUrl] = useState('');

  // 3-depth Node Modal State
  const [isTreeNodeModalOpen, setIsTreeNodeModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD_FOLDER' | 'ADD_CHILD' | 'EDIT'>('ADD_CHILD');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [editingTreeNode, setEditingTreeNode] = useState<SystemTreeNode | null>(null);

  // Load all data when user, tab or selected node changes
  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser?.user_id, activeTab, selectedNode?.node_id]);

  const loadData = () => {
    if (!currentUser) return;
    setBookmarks(StorageEngine.getUserBookmarks(currentUser.user_id));
    setTodos(StorageEngine.getUserTodos(currentUser.user_id));
    setNotes(StorageEngine.getUserNotes(currentUser.user_id));
  };

  // --- Bookmark CRUD ---
  const handleAddBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newTitle.trim() || !newUrl.trim()) return;

    let formattedUrl = newUrl.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    StorageEngine.addBookmark(currentUser.user_id, newTitle.trim(), formattedUrl, false);
    setNewTitle('');
    setNewUrl('');
    setIsAddingBookmark(false);
    loadData();
    if (onDataChanged) onDataChanged();
  };

  const handleStartEditBookmark = (bm: UserBookmark) => {
    setEditingBookmark(bm);
    setEditTitle(bm.title);
    setEditUrl(bm.url);
  };

  const handleSaveEditBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBookmark || !editTitle.trim() || !editUrl.trim()) return;

    let formattedUrl = editUrl.trim();
    if (!formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    StorageEngine.updateBookmark(editingBookmark.bookmark_id, editTitle.trim(), formattedUrl);
    setEditingBookmark(null);
    loadData();
    if (onDataChanged) onDataChanged();
  };

  const handleTogglePin = (bookmarkId: string) => {
    StorageEngine.toggleBookmarkPin(bookmarkId);
    loadData();
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteBookmark = (bookmarkId: string) => {
    if (confirm('선택한 즐겨찾기 항목을 삭제하시겠습니까?')) {
      StorageEngine.deleteBookmark(bookmarkId);
      loadData();
      if (onDataChanged) onDataChanged();
    }
  };

  // --- To-Do CRUD ---
  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newTodoText.trim()) return;

    StorageEngine.addTodo(currentUser.user_id, newTodoText.trim());
    setNewTodoText('');
    loadData();
  };

  const handleToggleTodo = (todoId: string) => {
    StorageEngine.toggleTodo(todoId);
    loadData();
  };

  const handleSaveEditTodo = (todoId: string) => {
    if (!editingTodoText.trim()) return;
    StorageEngine.updateTodo(todoId, editingTodoText.trim());
    setEditingTodoId(null);
    loadData();
  };

  const handleDeleteTodo = (todoId: string) => {
    StorageEngine.deleteTodo(todoId);
    loadData();
  };

  // --- Note CRUD & Handlers ---
  const handleRegisterNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !newNoteContent.trim()) return;

    const targetNodeId = (assignToCurrentNode && selectedNode) ? selectedNode.node_id : null;
    const targetNodeTitle = (assignToCurrentNode && selectedNode) ? selectedNode.title : null;

    StorageEngine.addUserNote(
      currentUser.user_id,
      newNoteContent.trim(),
      targetNodeId,
      targetNodeTitle
    );
    setNewNoteContent('');
    setIsNoteRegisteredSuccess(true);
    setTimeout(() => setIsNoteRegisteredSuccess(false), 2500);
    loadData();
    if (onDataChanged) {
      setTimeout(() => {
        onDataChanged();
      }, 300);
    }
  };

  const handleDeleteNote = (noteId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (confirm('해당 메모를 삭제하시겠습니까?')) {
      StorageEngine.deleteUserNote(noteId, currentUser?.user_id);
      if (selectedNoteForDetail?.note_id === noteId) {
        setSelectedNoteForDetail(null);
        setEditingNoteInModal(null);
      }
      loadData();
      if (onDataChanged) {
        setTimeout(() => {
          onDataChanged();
        }, 300);
      }
    }
  };

  const handleStartEditInModal = (note: UserNote) => {
    setEditingNoteInModal(note);
    setEditModalContent(note.content);
    setEditModalNodeId(note.node_id || null);
    setEditModalNodeTitle(note.node_title || null);
  };

  const handleSaveEditInModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingNoteInModal || !editModalContent.trim()) return;

    StorageEngine.updateUserNote(
      editingNoteInModal.note_id,
      editModalContent.trim(),
      currentUser?.user_id,
      editModalNodeId,
      editModalNodeTitle
    );
    const updated: UserNote = {
      ...editingNoteInModal,
      content: editModalContent.trim(),
      node_id: editModalNodeId,
      node_title: editModalNodeTitle,
      updated_at: new Date().toISOString(),
    };
    setSelectedNoteForDetail(updated);
    setEditingNoteInModal(null);
    loadData();
    if (onDataChanged) {
      setTimeout(() => {
        onDataChanged();
      }, 300);
    }
  };

  const handleCopyNoteContent = (content: string, noteId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    navigator.clipboard.writeText(content);
    setCopiedNoteId(noteId);
    setTimeout(() => setCopiedNoteId(null), 2000);
  };

  const formatDateTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return isoString;
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } catch {
      return isoString;
    }
  };

  const formatDateOnly = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      if (isNaN(date.getTime())) return '';
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch {
      return '';
    }
  };

  const filteredNotes = notes.filter((note) => {
    const matchesKeyword =
      !searchKeyword.trim() ||
      note.content.toLowerCase().includes(searchKeyword.trim().toLowerCase()) ||
      Boolean(note.node_title && note.node_title.toLowerCase().includes(searchKeyword.trim().toLowerCase()));

    const noteDate = formatDateOnly(note.created_at || note.updated_at);
    let matchesDate = true;

    if (dateQuickFilter === 'TODAY') {
      const today = formatDateOnly(new Date().toISOString());
      matchesDate = noteDate === today;
    } else if (dateQuickFilter === 'WEEK') {
      const noteTime = new Date(note.created_at || note.updated_at).getTime();
      const weekAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
      matchesDate = noteTime >= weekAgo;
    } else if (filterDate) {
      matchesDate = noteDate === filterDate;
    }

    let matchesCategory = true;
    if (noteCategoryFilter === 'CURRENT' && selectedNode) {
      matchesCategory = note.node_id === selectedNode.node_id;
    } else if (noteCategoryFilter === 'GENERAL') {
      matchesCategory = !note.node_id;
    } else if (noteCategoryFilter !== 'ALL') {
      matchesCategory = note.node_id === noteCategoryFilter;
    }

    return matchesKeyword && matchesDate && matchesCategory;
  });

  const handleReorderSubItem = (nodeId: string, direction: 'UP' | 'DOWN') => {
    StorageEngine.reorderSystemTree(nodeId, direction, currentUser?.user_id);
    if (onDataChanged) onDataChanged();
  };

  const handleDeleteSubItem = (nodeId: string, title: string) => {
    if (confirm(`[${title}] 하위 시스템 항목을 삭제하시겠습니까?`)) {
      const tree = StorageEngine.getSystemTree(currentUser?.user_id);
      const deleteRecursive = (list: SystemTreeNode[]): SystemTreeNode[] => {
        return list
          .filter((n) => n.node_id !== nodeId)
          .map((n) => ({
            ...n,
            children: n.children ? deleteRecursive(n.children) : undefined,
          }));
      };
      StorageEngine.saveSystemTree(deleteRecursive(tree), currentUser?.user_id);
      if (onDataChanged) onDataChanged();
    }
  };

  const handleStartEditSubItem = (child: SystemTreeNode) => {
    setEditingSubNode(child);
    setEditSubTitle(child.title);
    setEditSubUrl(child.url || '');
  };

  const handleSaveEditSubItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSubNode || !editSubTitle.trim()) return;

    let formattedUrl: string | null = editSubUrl.trim();
    if (formattedUrl && !formattedUrl.startsWith('http://') && !formattedUrl.startsWith('https://')) {
      formattedUrl = `https://${formattedUrl}`;
    }

    const tree = StorageEngine.getSystemTree(currentUser?.user_id);
    const updateRecursive = (list: SystemTreeNode[]): boolean => {
      for (let i = 0; i < list.length; i++) {
        if (list[i].node_id === editingSubNode.node_id) {
          list[i] = {
            ...list[i],
            title: editSubTitle.trim(),
            url: formattedUrl,
          };
          return true;
        }
        if (list[i].children && updateRecursive(list[i].children!)) return true;
      }
      return false;
    };

    updateRecursive(tree);
    StorageEngine.saveSystemTree(tree, currentUser?.user_id);
    setEditingSubNode(null);
    if (onDataChanged) onDataChanged();
  };

  const pinnedBookmarks = bookmarks.filter((b) => b.is_pinned);
  const unpinnedBookmarks = bookmarks.filter((b) => !b.is_pinned);

  if (!currentUser) {
    return (
      <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center text-amber-800">
        <p className="font-semibold text-base mb-1">로그인이 필요합니다</p>
        <p className="text-xs text-amber-600">
          나만의 프라이빗 즐겨찾기 및 To-Do 체크리스트를 이용하려면 로그인해 주세요.
        </p>
      </div>
    );
  }

  // Get current 2-depth children of selectedNode from fresh storage
  const currentTree = StorageEngine.getSystemTree(currentUser?.user_id);
  const freshSelectedNode = selectedNode
    ? currentTree.find((n) => n.node_id === selectedNode.node_id) || selectedNode
    : null;
  const subChildren = freshSelectedNode?.children || [];

  return (
    <div className="space-y-4">

      {/* Tab 1: Pinned Widgets (50% larger) */}
      {activeTab === 'PINNED' && (
        <div className="bg-gradient-to-br from-amber-50/70 to-orange-50/50 rounded-3xl p-6 sm:p-7 border border-amber-200/90 shadow-sm space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-100 rounded-2xl text-amber-700 shadow-xs">
              <Pin className="w-5 h-5 fill-amber-500" />
            </div>
            <div>
              <h3 className="font-black text-slate-900 text-lg sm:text-xl">상단 핀 고정 위젯 (Pinned)</h3>
              <p className="text-xs sm:text-sm text-slate-500">자주 사용하는 주요 업무 시스템 퀵링크</p>
            </div>
          </div>

          {pinnedBookmarks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {pinnedBookmarks.map((bm) => (
                <div
                  key={bm.bookmark_id}
                  className="bg-white rounded-2xl p-4 sm:p-4.5 border border-amber-200/80 shadow-xs flex items-center justify-between hover:shadow-lg transition-all group"
                >
                  <div className="flex items-center gap-2.5 overflow-hidden">
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400 flex-shrink-0"></span>
                    <a
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-bold text-sm sm:text-base text-slate-800 hover:text-amber-600 truncate"
                    >
                      {bm.title}
                    </a>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleStartEditBookmark(bm)}
                      title="수정"
                      className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleTogglePin(bm.bookmark_id)}
                      title="핀 고정 해제"
                      className="p-1.5 text-amber-500 hover:text-slate-400 rounded-lg hover:bg-amber-50 transition-colors"
                    >
                      <Pin className="w-4 h-4 fill-amber-500" />
                    </button>
                    <a
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-sky-50 transition-colors"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 text-sm text-slate-400 bg-white/70 rounded-2xl border border-dashed border-amber-200 font-medium">
              핀 고정된 시스템이 없습니다. 즐겨찾기 또는 트리 메뉴에서 📌 핀을 클릭해 보세요.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Bookmarks (50% larger) */}
      {activeTab === 'BOOKMARKS' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-sky-50 rounded-2xl text-sky-600 shadow-xs">
                <Bookmark className="w-5 h-5 fill-sky-500" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-lg sm:text-xl">My 즐겨찾기 (개인 업무 링크)</h3>
                <p className="text-xs sm:text-sm text-slate-500">개인별 자주 찾는 전산 포틀릿 관리</p>
              </div>
            </div>

            <button
              onClick={() => setIsAddingBookmark(!isAddingBookmark)}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-600 bg-sky-50 hover:bg-sky-100 px-4 py-2 rounded-2xl transition-colors shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>즐겨찾기 추가</span>
            </button>
          </div>

          {/* Add Bookmark Form */}
          {isAddingBookmark && (
            <form onSubmit={handleAddBookmark} className="bg-sky-50/80 p-4 sm:p-5 rounded-2xl border border-sky-200 space-y-3 shadow-xs">
              <div className="flex items-center justify-between text-sm font-bold text-sky-900">
                <span>새 개인 즐겨찾기 추가</span>
                <button type="button" onClick={() => setIsAddingBookmark(false)} className="text-slate-400 hover:text-slate-600 p-1">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="시스템 명칭 (예: 부서 공통 서식함)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500 bg-white"
                required
              />
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="접속 URL (예: https://docs.dept.ac.kr)"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-sky-500 bg-white"
                required
              />
              <button
                type="submit"
                className="w-full py-2.5 text-sm font-bold text-white bg-sky-600 hover:bg-sky-700 rounded-xl shadow-md transition-colors"
              >
                즐겨찾기에 저장
              </button>
            </form>
          )}

          {/* Bookmarks List */}
          <div className="space-y-2.5">
            {unpinnedBookmarks.length > 0 ? (
              unpinnedBookmarks.map((bm) => (
                <div
                  key={bm.bookmark_id}
                  className="bg-slate-50 hover:bg-slate-100/90 p-4 rounded-2xl border border-slate-200/80 flex items-center justify-between transition-colors shadow-xs"
                >
                  {editingBookmark?.bookmark_id === bm.bookmark_id ? (
                    <form onSubmit={handleSaveEditBookmark} className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded-xl w-1/3 bg-white"
                        required
                      />
                      <input
                        type="text"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="px-3 py-1.5 text-sm border border-slate-300 rounded-xl flex-1 bg-white"
                        required
                      />
                      <button type="submit" className="px-3 py-1.5 bg-sky-600 text-white text-xs font-bold rounded-xl">저장</button>
                      <button type="button" onClick={() => setEditingBookmark(null)} className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">취소</button>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 overflow-hidden">
                        <Bookmark className="w-4 h-4 text-sky-500 flex-shrink-0" />
                        <a href={bm.url} target="_blank" rel="noopener noreferrer" className="font-bold text-sm sm:text-base text-slate-800 hover:text-sky-600 truncate">
                          {bm.title}
                        </a>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button onClick={() => handleTogglePin(bm.bookmark_id)} title="상단 핀 고정" className="p-1.5 text-slate-300 hover:text-amber-500 rounded-lg hover:bg-white transition-colors">
                          <Pin className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleStartEditBookmark(bm)} title="수정" className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-white transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteBookmark(bm.bookmark_id)} title="삭제" className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                        <a href={bm.url} target="_blank" rel="noopener noreferrer" className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-white transition-colors">
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-slate-400 font-medium">
                등록된 일반 즐겨찾기가 없습니다. 우측 상단 [+ 추가] 버튼으로 나만의 퀵링크를 만드세요.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: To-Do Checklist (50% larger) */}
      {activeTab === 'TODOS' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-emerald-50 rounded-2xl text-emerald-600 shadow-xs">
                <CheckSquare className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-black text-slate-900 text-lg sm:text-xl">To-Do 체크리스트 (개인 할 일)</h3>
                <p className="text-xs sm:text-sm text-slate-500">오늘 처리할 필수 업무 항목 관리</p>
              </div>
            </div>
          </div>

          {/* Add Todo Form */}
          <form onSubmit={handleAddTodo} className="flex gap-2.5">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="새 업무 할 일 추가... (예: 14:00 면접위원 사전회의 준비)"
              className="flex-1 px-4 py-3 rounded-2xl border border-slate-200 text-sm sm:text-base focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 bg-slate-50/50"
              required
            />
            <button
              type="submit"
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-sm font-bold shadow-md transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>등록</span>
            </button>
          </form>

          {/* Todos List */}
          <div className="space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
            {todos.length > 0 ? (
              todos.map((todo) => (
                <div
                  key={todo.todo_id}
                  className={`p-4 rounded-2xl border flex items-center justify-between transition-colors shadow-xs ${
                    todo.completed ? 'bg-slate-50/80 border-slate-200 text-slate-400 line-through' : 'bg-white border-slate-200 text-slate-800 font-bold'
                  }`}
                >
                  {editingTodoId === todo.todo_id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTodoText}
                        onChange={(e) => setEditingTodoText(e.target.value)}
                        className="flex-1 px-3 py-1.5 border border-slate-300 rounded-xl text-sm no-underline bg-white"
                        required
                      />
                      <button onClick={() => handleSaveEditTodo(todo.todo_id)} className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-bold rounded-xl">저장</button>
                      <button onClick={() => setEditingTodoId(null)} className="px-3 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">취소</button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 overflow-hidden flex-1 cursor-pointer" onClick={() => handleToggleTodo(todo.todo_id)}>
                        {todo.completed ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <Square className="w-5 h-5 text-slate-300 hover:text-emerald-500 flex-shrink-0" />
                        )}
                        <span className="text-sm sm:text-base truncate">{todo.text}</span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button onClick={() => { setEditingTodoId(todo.todo_id); setEditingTodoText(todo.text); }} title="수정" className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors">
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button onClick={() => handleDeleteTodo(todo.todo_id)} title="삭제" className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-slate-400 font-medium">
                등록된 할 일이 없습니다. 상단 입력창에서 오늘 처리할 업무를 추가해 보세요.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Quick Notes / Work Memos */}
      {activeTab === 'NOTES' && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm space-y-6 animate-in fade-in duration-150">
          {/* Header */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-50 rounded-2xl text-indigo-600 shadow-xs">
                <StickyNote className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-black text-slate-900 text-lg sm:text-xl">개인 업무 메모 (Private Note)</h3>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                    DB 연동
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                  나만의 비공개 즉시 메모 보관함 (등록 일시/시간 자동 기록)
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
                총 {notes.length}개 메모
              </span>
            </div>
          </div>

          {/* New Memo Registration Input Area */}
          <form onSubmit={handleRegisterNote} className="bg-indigo-50/40 rounded-2xl p-4 sm:p-5 border border-indigo-100/80 space-y-3 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-indigo-600" />
                <span className="text-xs sm:text-sm font-bold text-indigo-950">새 업무 메모 작성</span>
                {isNoteRegisteredSuccess && (
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200 animate-in fade-in duration-200">
                    ✅ 등록 완료!
                  </span>
                )}
              </div>

              {selectedNode ? (
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs font-bold text-indigo-900 bg-white px-2.5 py-1 rounded-xl border border-indigo-200 shadow-2xs hover:bg-indigo-50/80 transition-colors">
                  <input
                    type="checkbox"
                    checked={assignToCurrentNode}
                    onChange={(e) => setAssignToCurrentNode(e.target.checked)}
                    className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 w-3.5 h-3.5 cursor-pointer"
                  />
                  <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                  <span>현재 업무 [<strong>{selectedNode.title}</strong>]에 연결</span>
                </label>
              ) : (
                <span className="text-xs text-slate-500 font-medium">
                  🌐 일반 메모로 저장 (좌측 트리에서 업무 선택 시 해당 업무로 자동 분류)
                </span>
              )}
            </div>

            <textarea
              value={newNoteContent}
              onChange={(e) => setNewNoteContent(e.target.value)}
              placeholder={
                selectedNode && assignToCurrentNode
                  ? `📌 [${selectedNode.title}] 업무 관련 메모를 작성하세요... (등록 후에도 다른 업무 메모와 함께 안전하게 개별 보존됩니다)`
                  : "📌 오늘 업무 메모, 아이디어, 회의록, 연락처 등을 작성하세요... (작성 후 [등록] 버튼을 누르면 DB에 영구 보존됩니다)"
              }
              rows={4}
              className="w-full p-3.5 sm:p-4 rounded-xl border border-slate-200 text-sm focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-white text-slate-800 leading-relaxed shadow-inner resize-y outline-none transition-all placeholder:text-slate-400"
              required
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 pt-1">
              <p className="text-xs text-slate-500">
                💡 <span className="font-semibold text-slate-700">Tip:</span> 메모를 클릭하면 전체 내용 확인 및 수정이 가능하며, 다른 업무를 진행해도 메모는 사라지지 않고 유지됩니다.
              </p>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md shadow-indigo-600/20 transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
              >
                <Plus className="w-4 h-4 stroke-[3]" />
                <span>등록</span>
              </button>
            </div>
          </form>

          {/* Search & Date Filter Section */}
          <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-3">
            <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2.5">
              {/* Keyword Search */}
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="메모 내용 및 키워드 검색..."
                  className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white"
                />
                {searchKeyword && (
                  <button
                    type="button"
                    onClick={() => setSearchKeyword('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Date Quick Filters */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
                <button
                  type="button"
                  onClick={() => { setDateQuickFilter('ALL'); setFilterDate(''); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    dateQuickFilter === 'ALL' && !filterDate
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  전체
                </button>
                <button
                  type="button"
                  onClick={() => { setDateQuickFilter('TODAY'); setFilterDate(''); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    dateQuickFilter === 'TODAY'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  오늘
                </button>
                <button
                  type="button"
                  onClick={() => { setDateQuickFilter('WEEK'); setFilterDate(''); }}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors whitespace-nowrap ${
                    dateQuickFilter === 'WEEK'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                >
                  최근 7일
                </button>

                {/* Date Picker */}
                <div className="relative flex items-center">
                  <input
                    type="date"
                    value={filterDate}
                    onChange={(e) => {
                      setFilterDate(e.target.value);
                      setDateQuickFilter('ALL');
                    }}
                    className="px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 bg-white text-slate-700 font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    title="일자 직접 선택"
                  />
                </div>

                {/* Clear Filter Button */}
                {(searchKeyword || filterDate || dateQuickFilter !== 'ALL') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchKeyword('');
                      setFilterDate('');
                      setDateQuickFilter('ALL');
                    }}
                    className="p-2 text-slate-500 hover:text-indigo-600 bg-white rounded-xl border border-slate-200 hover:bg-slate-100 transition-colors"
                    title="검색/필터 초기화"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Work Category Filter Chips */}
            <div className="pt-2 border-t border-slate-200/70 flex items-center gap-1.5 overflow-x-auto pb-0.5">
              <span className="text-[11px] font-bold text-slate-500 whitespace-nowrap mr-1">업무 분류:</span>
              <button
                type="button"
                onClick={() => setNoteCategoryFilter('ALL')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  noteCategoryFilter === 'ALL'
                    ? 'bg-slate-800 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                전체 ({notes.length})
              </button>
              {selectedNode && (
                <button
                  type="button"
                  onClick={() => setNoteCategoryFilter('CURRENT')}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1 ${
                    noteCategoryFilter === 'CURRENT'
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-indigo-50 text-indigo-800 hover:bg-indigo-100 border border-indigo-200'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  <span>현재 업무: {selectedNode.title}</span>
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-white/20 font-black">
                    {notes.filter((n) => n.node_id === selectedNode.node_id).length}
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setNoteCategoryFilter('GENERAL')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  noteCategoryFilter === 'GENERAL'
                    ? 'bg-slate-700 text-white shadow-xs'
                    : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                일반/미지정 ({notes.filter((n) => !n.node_id).length})
              </button>
            </div>

            {/* Filter Result Status Bar */}
            <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
              <span>
                검색 결과 <strong className="text-indigo-600 font-bold">{filteredNotes.length}</strong>건 (전체 {notes.length}건)
              </span>
              {(searchKeyword || filterDate || dateQuickFilter !== 'ALL' || noteCategoryFilter !== 'ALL') && (
                <span className="text-slate-400 font-medium">
                  {noteCategoryFilter === 'CURRENT' && selectedNode && `[업무: ${selectedNode.title}] `}
                  {noteCategoryFilter === 'GENERAL' && `[일반 메모] `}
                  {searchKeyword && `검색어: "${searchKeyword}" `}
                  {dateQuickFilter === 'TODAY' && '[오늘] '}
                  {dateQuickFilter === 'WEEK' && '[최근 7일] '}
                  {filterDate && `[${filterDate}] `}
                  필터 적용 중
                </span>
              )}
            </div>
          </div>

          {/* Memo List Cards */}
          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredNotes.length > 0 ? (
              filteredNotes.map((note) => (
                <div
                  key={note.note_id}
                  onClick={() => setSelectedNoteForDetail(note)}
                  className="group bg-gradient-to-r from-amber-50/50 via-white to-amber-50/30 hover:to-indigo-50/50 p-4 sm:p-5 rounded-2xl border border-slate-200/90 hover:border-indigo-300 shadow-xs hover:shadow-md transition-all cursor-pointer space-y-2.5"
                >
                  {/* Top Bar: Timestamp and Actions */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      {note.node_title ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-200 shadow-2xs">
                          <FolderOpen className="w-3 h-3 text-indigo-600" />
                          <span>{note.node_title}</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
                          <span>일반 메모</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-200/70">
                        <Calendar className="w-3.5 h-3.5 text-amber-700" />
                        <span>{formatDateTime(note.created_at)}</span>
                      </span>
                      {note.updated_at && note.updated_at !== note.created_at && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-100 text-slate-500 border border-slate-200">
                          수정됨
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        onClick={(e) => handleCopyNoteContent(note.content, note.note_id, e)}
                        title="내용 복사"
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-indigo-50 transition-colors"
                      >
                        {copiedNoteId === note.note_id ? (
                          <Check className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedNoteForDetail(note);
                          handleStartEditInModal(note);
                        }}
                        title="수정"
                        className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-sky-50 transition-colors"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={(e) => handleDeleteNote(note.note_id, e)}
                        title="삭제"
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Body preview */}
                  <p className="text-sm text-slate-800 line-clamp-3 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>

                  {/* Footer hint */}
                  <div className="pt-1 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-indigo-600 font-semibold transition-colors">
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="w-3 h-3" />
                      <span>클릭하여 전체 내용 팝업 확인</span>
                    </span>
                    <span className="text-slate-300">
                      ID: {note.note_id.substring(0, 10)}...
                    </span>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 px-4 rounded-2xl bg-slate-50/60 border border-dashed border-slate-200 text-slate-400 space-y-2">
                <StickyNote className="w-8 h-8 mx-auto text-slate-300" />
                <p className="text-sm font-semibold text-slate-600">
                  {searchKeyword || filterDate || dateQuickFilter !== 'ALL'
                    ? '검색 조건과 일치하는 업무 메모가 없습니다.'
                    : '등록된 업무 메모가 없습니다.'}
                </p>
                <p className="text-xs text-slate-400">
                  {searchKeyword || filterDate || dateQuickFilter !== 'ALL'
                    ? '상단의 검색어 또는 일자 필터를 변경해 보세요.'
                    : '상단 입력창에서 오늘 처리할 업무나 아이디어를 [등록]해 보세요.'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 5: 1-depth Category Inspector & 2-depth Sub-items Tree (50% larger) */}
      {activeTab === 'CATEGORY_INSPECTOR' && freshSelectedNode && (
        <div className="bg-white rounded-3xl p-6 sm:p-7 border border-indigo-200 shadow-sm space-y-5 animate-in fade-in duration-150">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 rounded-2xl text-indigo-700 shadow-xs">
                <FolderOpen className="w-6 h-6" />
              </div>
              <div>
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800">
                    1뎁스 카테고리
                  </span>
                  <h3 className="font-black text-slate-900 text-xl">{freshSelectedNode.title}</h3>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 mt-0.5">선택된 카테고리의 2뎁스 하위 업무 시스템 관리</p>
              </div>
            </div>

            <span className="text-xs sm:text-sm font-bold px-3.5 py-1.5 rounded-full bg-slate-100 text-slate-700">
              하위 항목 {subChildren.length}개
            </span>
          </div>

          {/* 2-depth Tree List */}
          <div className="space-y-3">
            <h4 className="text-sm font-bold text-slate-700 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              <span>등록된 2뎁스 하위 시스템 목록</span>
            </h4>

            {subChildren.length > 0 ? (
              subChildren.map((child) => (
                <div key={child.node_id} className="space-y-2">
                  {/* 2-depth Row */}
                  <div className="bg-slate-50 hover:bg-indigo-50/60 p-4 rounded-2xl border border-slate-200/90 flex items-center justify-between transition-colors shadow-xs">
                    {editingSubNode?.node_id === child.node_id ? (
                      <form onSubmit={handleSaveEditSubItem} className="flex-1 flex items-center gap-2.5">
                        <input
                          type="text"
                          value={editSubTitle}
                          onChange={(e) => setEditSubTitle(e.target.value)}
                          placeholder="시스템명"
                          className="px-3 py-1.5 text-sm border border-slate-300 rounded-xl w-1/3 bg-white"
                          required
                        />
                        <input
                          type="text"
                          value={editSubUrl}
                          onChange={(e) => setEditSubUrl(e.target.value)}
                          placeholder="https://..."
                          className="px-3 py-1.5 text-sm border border-slate-300 rounded-xl flex-1 bg-white"
                        />
                        <button type="submit" className="px-3.5 py-1.5 bg-indigo-600 text-white text-xs font-bold rounded-xl">저장</button>
                        <button type="button" onClick={() => setEditingSubNode(null)} className="px-3.5 py-1.5 bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">취소</button>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center gap-2.5 overflow-hidden">
                          <FolderOpen className="w-4 h-4 text-indigo-600 flex-shrink-0" />
                          <span className="font-bold text-sm sm:text-base text-slate-800 truncate">
                            {child.title}
                          </span>
                          {(child.auth_id || child.auth_password) && (
                            <span
                              title={`로그인 ID: ${child.auth_id || '(미등록)'}`}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs"
                            >
                              <Key className="w-3 h-3 text-amber-700" />
                              <span>계정설정</span>
                            </span>
                          )}
                          {child.children && child.children.length > 0 && (
                            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-200 text-slate-700 font-bold">
                              {child.children.length}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() => handleReorderSubItem(child.node_id, 'UP')}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                            title="위로 이동"
                          >
                            <ArrowUp className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleReorderSubItem(child.node_id, 'DOWN')}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                            title="아래로 이동"
                          >
                            <ArrowDown className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedParentId(null);
                              setModalMode('EDIT');
                              setEditingTreeNode(child);
                              setIsTreeNodeModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-sky-600 rounded-lg hover:bg-white transition-colors"
                            title="수정 및 로그인정보 관리"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteSubItem(child.node_id, child.title)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedParentId(child.node_id);
                              setModalMode('ADD_CHILD');
                              setEditingTreeNode(null);
                              setIsTreeNodeModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-emerald-600 rounded-lg hover:bg-white transition-colors"
                            title="3뎁스 하위 항목 추가"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                          {child.url && (
                            <a
                              href={child.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-white transition-colors"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* 3-depth Children List under this 2-depth node */}
                  {child.children && child.children.length > 0 && (
                    <div className="ml-6 pl-4 border-l-2 border-indigo-100 space-y-1.5 py-1">
                      {child.children.map((subChild) => (
                        <div
                          key={subChild.node_id}
                          className="bg-white hover:bg-slate-50 p-2.5 rounded-xl border border-slate-200/60 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 flex-shrink-0"></span>
                            <span className="font-semibold text-slate-700 truncate">{subChild.title}</span>
                            {(subChild.auth_id || subChild.auth_password) && (
                              <span
                                title={`로그인 ID: ${subChild.auth_id || '(미등록)'}`}
                                className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold bg-amber-100 text-amber-900 border border-amber-300"
                              >
                                <Key className="w-2.5 h-2.5 text-amber-700" />
                                <span>계정설정</span>
                              </span>
                            )}
                            {subChild.url && (
                              <span className="text-xs text-slate-400 truncate max-w-xs">{subChild.url}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleReorderSubItem(subChild.node_id, 'UP')}
                              className="p-1 text-slate-400 hover:text-indigo-600 rounded-lg"
                              title="위로 이동"
                            >
                              <ArrowUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleReorderSubItem(subChild.node_id, 'DOWN')}
                              className="p-1 text-slate-400 hover:text-indigo-600 rounded-lg"
                              title="아래로 이동"
                            >
                              <ArrowDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTreeNode(subChild);
                                setModalMode('EDIT');
                                setSelectedParentId(null);
                                setIsTreeNodeModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-sky-600 rounded-lg"
                              title="수정 및 로그인정보 관리"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteSubItem(subChild.node_id, subChild.title)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded-lg"
                              title="삭제"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                            {subChild.url && (
                              <a
                                href={subChild.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1 text-sky-600 hover:text-sky-700 rounded-lg ml-1"
                              >
                                <ExternalLink className="w-3.5 h-3.5" />
                              </a>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-8 text-sm text-slate-400 bg-slate-50/60 rounded-2xl border border-dashed border-slate-200 font-medium">
                등록된 2뎁스 하위 시스템이 없습니다.
              </div>
            )}
          </div>
        </div>
      )}

{/* 3-depth Tree Node Add/Edit Modal */}
      <SystemTreeNodeModal
        isOpen={isTreeNodeModalOpen}
        mode={modalMode}
        parentId={selectedParentId}
        initialData={editingTreeNode}
        userId={currentUser?.user_id}
        onClose={() => setIsTreeNodeModalOpen(false)}
        onSuccess={() => {
          if (onDataChanged) onDataChanged();
        }}
      />

      {/* Memo Detail Popup Modal */}
      {selectedNoteForDetail && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/80">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-indigo-100 rounded-2xl text-indigo-700 shadow-xs">
                  <StickyNote className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-lg sm:text-xl">업무 메모 상세 확인</h3>
                  <p className="text-xs text-slate-500">개인 비공개 등록 메모 전체 내용</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedNoteForDetail(null);
                  setEditingNoteInModal(null);
                }}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 rounded-xl transition-colors cursor-pointer"
                title="닫기"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Metadata */}
            <div className="px-6 py-3 bg-amber-50/50 border-b border-amber-100/80 flex items-center justify-between flex-wrap gap-2 text-xs">
              <div className="flex items-center gap-2.5 flex-wrap">
                {selectedNoteForDetail.node_title ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-indigo-100 text-indigo-900 border border-indigo-200">
                    <FolderOpen className="w-3.5 h-3.5 text-indigo-600" />
                    <span>연결 업무: {selectedNoteForDetail.node_title}</span>
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                    <span>일반/공통 메모</span>
                  </span>
                )}
                <div className="flex items-center gap-1.5 text-amber-900 font-bold">
                  <Calendar className="w-3.5 h-3.5 text-amber-700" />
                  <span>등록: {formatDateTime(selectedNoteForDetail.created_at)}</span>
                </div>
              </div>
              {selectedNoteForDetail.updated_at && selectedNoteForDetail.updated_at !== selectedNoteForDetail.created_at && (
                <div className="flex items-center gap-1.5 text-slate-500 font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>수정: {formatDateTime(selectedNoteForDetail.updated_at)}</span>
                </div>
              )}
            </div>

            {/* Modal Content Body */}
            <div className="p-6 flex-1 overflow-y-auto space-y-4">
              {editingNoteInModal ? (
                <form onSubmit={handleSaveEditInModal} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold text-slate-700">
                      연결 업무 시스템 설정
                    </label>
                    <div className="flex items-center gap-2">
                      <select
                        value={editModalNodeId || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (!val) {
                            setEditModalNodeId(null);
                            setEditModalNodeTitle(null);
                          } else {
                            const found = currentTree.find((n) => n.node_id === val);
                            setEditModalNodeId(val);
                            setEditModalNodeTitle(found ? found.title : editModalNodeTitle);
                          }
                        }}
                        className="px-3.5 py-2 text-xs sm:text-sm rounded-xl border border-slate-300 bg-white text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
                      >
                        <option value="">🌐 일반/미지정 메모</option>
                        {currentTree.map((n) => (
                          <option key={n.node_id} value={n.node_id}>
                            📁 {n.title}
                          </option>
                        ))}
                      </select>
                      <span className="text-xs text-slate-400">
                        (해당 업무 메모로 분류 관리됩니다)
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      메모 내용 수정
                    </label>
                    <textarea
                      value={editModalContent}
                      onChange={(e) => setEditModalContent(e.target.value)}
                      rows={10}
                      className="w-full p-4 rounded-2xl border border-slate-300 text-sm sm:text-base focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 bg-white text-slate-800 leading-relaxed shadow-inner resize-y outline-none"
                      required
                    />
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingNoteInModal(null)}
                      className="px-4 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors"
                    >
                      취소
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-indigo-600 hover:bg-indigo-700 text-white shadow-md transition-colors"
                    >
                      수정 완료
                    </button>
                  </div>
                </form>
              ) : (
                <div className="bg-amber-50/30 p-5 rounded-2xl border border-amber-200/60 min-h-[200px]">
                  <p className="text-sm sm:text-base text-slate-800 whitespace-pre-wrap leading-relaxed select-text font-normal">
                    {selectedNoteForDetail.content}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer Actions */}
            {!editingNoteInModal && (
              <div className="p-4 sm:p-5 border-t border-slate-100 flex items-center justify-between bg-slate-50/80 gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyNoteContent(selectedNoteForDetail.content, selectedNoteForDetail.note_id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white text-slate-700 border border-slate-200 hover:bg-slate-100 transition-colors shadow-xs cursor-pointer"
                  >
                    {copiedNoteId === selectedNoteForDetail.note_id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="text-emerald-700 font-black">복사 완료!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-500" />
                        <span>내용 복사</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleStartEditInModal(selectedNoteForDetail)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors shadow-xs cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>수정</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteNote(selectedNoteForDetail.note_id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100 transition-colors shadow-xs cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>삭제</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedNoteForDetail(null);
                    setEditingNoteInModal(null);
                  }}
                  className="px-5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-slate-800 hover:bg-slate-900 text-white shadow-md transition-colors cursor-pointer"
                >
                  닫기
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
