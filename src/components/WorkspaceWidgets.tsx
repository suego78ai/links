'use client';

import React, { useState, useEffect } from 'react';
import { UserBookmark, UserTodo, SystemTreeNode } from '@/lib/types';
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
  Layers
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

  // Quick Note state
  const [noteText, setNoteText] = useState('');
  const [isSavedNote, setIsSavedNote] = useState(false);

  // 2-depth Sub-item Edit State for selected category
  const [editingSubNode, setEditingSubNode] = useState<SystemTreeNode | null>(null);
  const [editSubTitle, setEditSubTitle] = useState('');
  const [editSubUrl, setEditSubUrl] = useState('');

  // 3-depth Node Modal State
  const [isTreeNodeModalOpen, setIsTreeNodeModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD_FOLDER' | 'ADD_CHILD' | 'EDIT'>('ADD_CHILD');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [editingTreeNode, setEditingTreeNode] = useState<SystemTreeNode | null>(null);

  useEffect(() => {
    if (currentUser) {
      loadData();
    }
  }, [currentUser, activeTab, selectedNode]);

  const loadData = () => {
    if (!currentUser) return;
    setBookmarks(StorageEngine.getUserBookmarks(currentUser.user_id));
    setTodos(StorageEngine.getUserTodos(currentUser.user_id));
    setNoteText(StorageEngine.getUserNote(currentUser.user_id));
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

  // --- Note Save ---
  const handleSaveNote = () => {
    if (!currentUser) return;
    StorageEngine.saveUserNote(currentUser.user_id, noteText);
    setIsSavedNote(true);
    setTimeout(() => setIsSavedNote(false), 2000);
  };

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


      {/* Tab 1: Pinned Widgets */}
      {activeTab === 'PINNED' && (
        <div className="bg-gradient-to-br from-amber-50/60 to-orange-50/40 rounded-2xl p-5 border border-amber-200/80 shadow-sm space-y-3">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-100 rounded-xl text-amber-700">
              <Pin className="w-4 h-4 fill-amber-500" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">상단 핀 고정 위젯 (Pinned)</h3>
              <p className="text-xs text-slate-500">자주 사용하는 주요 업무 시스템 퀵링크</p>
            </div>
          </div>

          {pinnedBookmarks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {pinnedBookmarks.map((bm) => (
                <div
                  key={bm.bookmark_id}
                  className="bg-white rounded-xl p-3 border border-amber-200/70 shadow-xs flex items-center justify-between hover:shadow-md transition-shadow group"
                >
                  <div className="flex items-center gap-2 overflow-hidden">
                    <span className="w-2 h-2 rounded-full bg-amber-400 flex-shrink-0"></span>
                    <a
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-xs text-slate-800 hover:text-amber-600 truncate"
                    >
                      {bm.title}
                    </a>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleStartEditBookmark(bm)}
                      title="수정"
                      className="p-1 text-slate-400 hover:text-sky-600 rounded"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleTogglePin(bm.bookmark_id)}
                      title="핀 고정 해제"
                      className="p-1 text-amber-500 hover:text-slate-400 rounded"
                    >
                      <Pin className="w-3.5 h-3.5 fill-amber-500" />
                    </button>
                    <a
                      href={bm.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-1 text-slate-400 hover:text-sky-600 rounded"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-xs text-slate-400 bg-white/60 rounded-xl border border-dashed border-amber-200">
              핀 고정된 시스템이 없습니다. 즐겨찾기 또는 트리 메뉴에서 📌 핀을 클릭해 보세요.
            </div>
          )}
        </div>
      )}

      {/* Tab 2: My Bookmarks */}
      {activeTab === 'BOOKMARKS' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-sky-50 rounded-xl text-sky-600">
                <Bookmark className="w-4 h-4 fill-sky-500" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">My 즐겨찾기 (개인 업무 링크)</h3>
                <p className="text-xs text-slate-500">개인별 자주 찾는 전산 포틀릿 관리</p>
              </div>
            </div>

            <button
              onClick={() => setIsAddingBookmark(!isAddingBookmark)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 bg-sky-50 hover:bg-sky-100 px-3 py-1.5 rounded-xl transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>즐겨찾기 추가</span>
            </button>
          </div>

          {/* Add Bookmark Form */}
          {isAddingBookmark && (
            <form onSubmit={handleAddBookmark} className="bg-sky-50/70 p-3.5 rounded-xl border border-sky-200/80 space-y-2.5">
              <div className="flex items-center justify-between text-xs font-bold text-sky-900">
                <span>새 개인 즐겨찾기 추가</span>
                <button type="button" onClick={() => setIsAddingBookmark(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="시스템 명칭 (예: 부서 공통 서식함)"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-1 focus:ring-sky-500 bg-white"
                required
              />
              <input
                type="text"
                value={newUrl}
                onChange={(e) => setNewUrl(e.target.value)}
                placeholder="접속 URL (예: https://docs.dept.ac.kr)"
                className="w-full px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:ring-1 focus:ring-sky-500 bg-white"
                required
              />
              <button
                type="submit"
                className="w-full py-1.5 text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 rounded-lg shadow-xs"
              >
                즐겨찾기에 저장
              </button>
            </form>
          )}

          {/* Bookmarks List */}
          <div className="space-y-2">
            {unpinnedBookmarks.length > 0 ? (
              unpinnedBookmarks.map((bm) => (
                <div
                  key={bm.bookmark_id}
                  className="bg-slate-50 hover:bg-slate-100/80 p-3 rounded-xl border border-slate-200/70 flex items-center justify-between transition-colors"
                >
                  {editingBookmark?.bookmark_id === bm.bookmark_id ? (
                    <form onSubmit={handleSaveEditBookmark} className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="px-2 py-1 text-xs border rounded w-1/3"
                        required
                      />
                      <input
                        type="text"
                        value={editUrl}
                        onChange={(e) => setEditUrl(e.target.value)}
                        className="px-2 py-1 text-xs border rounded flex-1"
                        required
                      />
                      <button type="submit" className="px-2 py-1 bg-sky-600 text-white text-[11px] rounded">저장</button>
                      <button type="button" onClick={() => setEditingBookmark(null)} className="px-2 py-1 bg-slate-200 text-slate-600 text-[11px] rounded">취소</button>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 overflow-hidden">
                        <Bookmark className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                        <a href={bm.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-xs text-slate-800 hover:text-sky-600 truncate">
                          {bm.title}
                        </a>
                      </div>

                      <div className="flex items-center gap-1">
                        <button onClick={() => handleTogglePin(bm.bookmark_id)} title="상단 핀 고정" className="p-1 text-slate-300 hover:text-amber-500 rounded">
                          <Pin className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleStartEditBookmark(bm)} title="수정" className="p-1 text-slate-400 hover:text-sky-600 rounded">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteBookmark(bm.bookmark_id)} title="삭제" className="p-1 text-slate-400 hover:text-rose-600 rounded">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <a href={bm.url} target="_blank" rel="noopener noreferrer" className="p-1 text-slate-400 hover:text-sky-600 rounded">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-slate-400">
                등록된 일반 즐겨찾기가 없습니다. 우측 상단 [+ 추가] 버튼으로 나만의 퀵링크를 만드세요.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 3: To-Do Checklist */}
      {activeTab === 'TODOS' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600">
                <CheckSquare className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">To-Do 체크리스트 (개인 할 일)</h3>
                <p className="text-xs text-slate-500">오늘 처리할 필수 업무 항목 관리</p>
              </div>
            </div>
          </div>

          {/* Add Todo Form */}
          <form onSubmit={handleAddTodo} className="flex gap-2">
            <input
              type="text"
              value={newTodoText}
              onChange={(e) => setNewTodoText(e.target.value)}
              placeholder="새 업무 할 일 추가... (예: 14:00 면접위원 사전회의 준비)"
              className="flex-1 px-3.5 py-2 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
              required
            />
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>등록</span>
            </button>
          </form>

          {/* Todos List */}
          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
            {todos.length > 0 ? (
              todos.map((todo) => (
                <div
                  key={todo.todo_id}
                  className={`p-3 rounded-xl border flex items-center justify-between transition-colors ${
                    todo.completed ? 'bg-slate-50/70 border-slate-200 text-slate-400 line-through' : 'bg-white border-slate-200 text-slate-800 font-medium'
                  }`}
                >
                  {editingTodoId === todo.todo_id ? (
                    <div className="flex-1 flex items-center gap-2">
                      <input
                        type="text"
                        value={editingTodoText}
                        onChange={(e) => setEditingTodoText(e.target.value)}
                        className="flex-1 px-2 py-1 border rounded text-xs no-underline"
                        required
                      />
                      <button onClick={() => handleSaveEditTodo(todo.todo_id)} className="px-2 py-1 bg-emerald-600 text-white text-[11px] rounded">저장</button>
                      <button onClick={() => setEditingTodoId(null)} className="px-2 py-1 bg-slate-200 text-slate-600 text-[11px] rounded">취소</button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2.5 overflow-hidden flex-1 cursor-pointer" onClick={() => handleToggleTodo(todo.todo_id)}>
                        {todo.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300 hover:text-emerald-500 flex-shrink-0" />
                        )}
                        <span className="text-xs truncate">{todo.text}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <button onClick={() => { setEditingTodoId(todo.todo_id); setEditingTodoText(todo.text); }} title="수정" className="p-1 text-slate-400 hover:text-emerald-600 rounded">
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button onClick={() => handleDeleteTodo(todo.todo_id)} title="삭제" className="p-1 text-slate-400 hover:text-rose-600 rounded">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-6 text-xs text-slate-400">
                등록된 할 일이 없습니다. 상단 입력창에서 오늘 처리할 업무를 추가해 보세요.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tab 4: Quick Notes */}
      {activeTab === 'NOTES' && (
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-50 rounded-xl text-indigo-600">
                <StickyNote className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-bold text-slate-900 text-base">개인 업무 메모 (Private Note)</h3>
                <p className="text-xs text-slate-500">나만의 비공개 즉시 메모 보관함</p>
              </div>
            </div>

            <button
              onClick={handleSaveNote}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-xs transition-colors"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSavedNote ? '저장 완료!' : '메모 저장'}</span>
            </button>
          </div>

          <textarea
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="📌 개인 업무 메모 및 단기 기억용 아이디어 보관...\n\n- 예: 15:00 성적 입력 시스템 점검\n- 예: 17:00 기획안 초안 공유"
            rows={7}
            className="w-full p-3.5 rounded-xl border border-slate-200 text-xs focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 bg-amber-50/30 text-slate-800 leading-relaxed"
          />
        </div>
      )}

      {/* Tab 5: 1-depth Category Inspector & 2-depth Sub-items Tree */}
      {activeTab === 'CATEGORY_INSPECTOR' && freshSelectedNode && (
        <div className="bg-white rounded-2xl p-5 border border-indigo-200 shadow-sm space-y-4 animate-in fade-in duration-150">
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="p-2.5 bg-indigo-100 rounded-xl text-indigo-700">
                <FolderOpen className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800">
                    1뎁스 카테고리
                  </span>
                  <h3 className="font-extrabold text-slate-900 text-lg">{freshSelectedNode.title}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">선택된 카테고리의 2뎁스 하위 업무 시스템 관리</p>
              </div>
            </div>

            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
              하위 항목 {subChildren.length}개
            </span>
          </div>

          {/* 2-depth Tree List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-600" />
              <span>등록된 2뎁스 하위 시스템 목록</span>
            </h4>

            {subChildren.length > 0 ? (
              subChildren.map((child) => (
                <div key={child.node_id} className="space-y-1.5">
                  {/* 2-depth Row */}
                  <div className="bg-slate-50 hover:bg-indigo-50/50 p-3 rounded-xl border border-slate-200/80 flex items-center justify-between transition-colors">
                    {editingSubNode?.node_id === child.node_id ? (
                      <form onSubmit={handleSaveEditSubItem} className="flex-1 flex items-center gap-2">
                        <input
                          type="text"
                          value={editSubTitle}
                          onChange={(e) => setEditSubTitle(e.target.value)}
                          placeholder="시스템명"
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg w-1/3 bg-white"
                          required
                        />
                        <input
                          type="text"
                          value={editSubUrl}
                          onChange={(e) => setEditSubUrl(e.target.value)}
                          placeholder="https://..."
                          className="px-2.5 py-1 text-xs border border-slate-300 rounded-lg flex-1 bg-white"
                        />
                        <button type="submit" className="px-3 py-1 bg-indigo-600 text-white text-xs font-semibold rounded-lg">저장</button>
                        <button type="button" onClick={() => setEditingSubNode(null)} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs rounded-lg">취소</button>
                      </form>
                    ) : (
                      <>
                        <div className="flex items-center gap-2 overflow-hidden flex-1">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-500 flex-shrink-0" />
                          <span className="font-bold text-xs text-slate-800">{child.title}</span>
                          {child.url && (
                            <span className="text-[11px] text-slate-400 truncate max-w-xs">{child.url}</span>
                          )}
                          {child.children && child.children.length > 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-indigo-100 text-indigo-700">
                              3뎁스 {child.children.length}개
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => {
                              setModalMode('ADD_CHILD');
                              setSelectedParentId(child.node_id);
                              setEditingTreeNode(null);
                              setIsTreeNodeModalOpen(true);
                            }}
                            className="px-2 py-0.5 rounded text-[11px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-0.5"
                            title="3뎁스 하위 시스템 추가"
                          >
                            <Plus className="w-3 h-3" />
                            <span>3뎁스 추가</span>
                          </button>

                          <button
                            onClick={() => handleReorderSubItem(child.node_id, 'UP')}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                            title="위로 이동"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleReorderSubItem(child.node_id, 'DOWN')}
                            className="p-1 text-slate-400 hover:text-indigo-600 rounded transition-colors"
                            title="아래로 이동"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleStartEditSubItem(child)}
                            className="p-1 text-slate-400 hover:text-sky-600 rounded transition-colors"
                            title="수정"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteSubItem(child.node_id, child.title)}
                            className="p-1 text-slate-400 hover:text-rose-600 rounded transition-colors"
                            title="삭제"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>

                          {child.url && (
                            <a
                              href={child.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 bg-white hover:bg-indigo-100 border border-indigo-200 px-2 py-1 rounded-lg transition-colors ml-1"
                            >
                              <span>접속</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Render 3-depth Children List if present */}
                  {child.children && child.children.length > 0 && (
                    <div className="pl-4 space-y-1 border-l-2 border-indigo-200 ml-3 py-1">
                      {child.children.map((subChild) => (
                        <div
                          key={subChild.node_id}
                          className="bg-white hover:bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex items-center justify-between text-xs"
                        >
                          <div className="flex items-center gap-2 overflow-hidden">
                            <span className="text-indigo-400 font-bold">└</span>
                            <span className="font-semibold text-slate-800">{subChild.title}</span>
                            {subChild.url && (
                              <span className="text-[10px] text-slate-400 truncate max-w-xs">{subChild.url}</span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleReorderSubItem(subChild.node_id, 'UP')}
                              className="p-0.5 text-slate-400 hover:text-indigo-600 rounded"
                              title="위로 이동"
                            >
                              <ArrowUp className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleReorderSubItem(subChild.node_id, 'DOWN')}
                              className="p-0.5 text-slate-400 hover:text-indigo-600 rounded"
                              title="아래로 이동"
                            >
                              <ArrowDown className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => {
                                setEditingTreeNode(subChild);
                                setModalMode('EDIT');
                                setSelectedParentId(null);
                                setIsTreeNodeModalOpen(true);
                              }}
                              className="p-0.5 text-slate-400 hover:text-sky-600 rounded"
                              title="수정"
                            >
                              <Pencil className="w-3 h-3" />
                            </button>
                            <button
                              onClick={() => handleDeleteSubItem(subChild.node_id, subChild.title)}
                              className="p-0.5 text-slate-400 hover:text-rose-600 rounded"
                              title="삭제"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                            {subChild.url && (
                              <a
                                href={subChild.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-0.5 text-sky-600 hover:text-sky-700 rounded ml-1"
                              >
                                <ExternalLink className="w-3 h-3" />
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
              <div className="text-center py-6 text-xs text-slate-400 bg-slate-50/50 rounded-xl border border-dashed border-slate-200">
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
    </div>
  );
}
