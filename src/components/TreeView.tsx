'use client';

import React, { useState } from 'react';
import { SystemTreeNode } from '@/lib/types';
import { 
  Folder, 
  FolderOpen, 
  ChevronRight, 
  ChevronDown, 
  ExternalLink, 
  Pin, 
  Search,
  Layers,
  Sparkles,
  Pencil,
  Plus,
  Trash2,
  FolderPlus,
  ArrowUp,
  ArrowDown,
  GripVertical,
  Key,
  Lock,
  Copy,
  Check,
  Eye,
  EyeOff,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StorageEngine } from '@/lib/storage';
import { SystemTreeNodeModal } from '@/components/AdminModals';

interface TreeViewProps {
  nodes: SystemTreeNode[];
  selectedNodeId?: string | null;
  onSelectCategoryNode?: (node: SystemTreeNode) => void;
  onPinAdded?: () => void;
  onTreeUpdated?: () => void;
}

export default function TreeView({
  nodes,
  selectedNodeId,
  onSelectCategoryNode,
  onPinAdded,
  onTreeUpdated,
}: TreeViewProps) {
  const { currentUser } = useAuth();
  
  // Modal control states
  const [isTreeModalOpen, setIsTreeModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'ADD_FOLDER' | 'ADD_CHILD' | 'EDIT'>('EDIT');
  const [selectedParentId, setSelectedParentId] = useState<string | null>(null);
  const [editingNode, setEditingNode] = useState<SystemTreeNode | null>(null);

  // Auth / Login Info View Modal State
  const [viewingAuthNode, setViewingAuthNode] = useState<SystemTreeNode | null>(null);
  const [copiedField, setCopiedField] = useState<'ID' | 'PW' | null>(null);
  const [isAuthPwRevealed, setIsAuthPwRevealed] = useState(false);

  const [expandedNodes, setExpandedNodes] = useState<Record<string, boolean>>({
    'tree-1': true,
    'tree-2': true,
    'tree-3': true,
    'tree-4': true,
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Drag and Drop State
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  const [dragOverNodeId, setDragOverNodeId] = useState<string | null>(null);

  const toggleExpand = (nodeId: string) => {
    setExpandedNodes((prev) => ({
      ...prev,
      [nodeId]: !prev[nodeId],
    }));
  };

  const handleDragStartNode = (e: React.DragEvent, node: SystemTreeNode) => {
    e.stopPropagation();
    setDraggedNodeId(node.node_id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', node.node_id);
  };

  const handleDragOverNode = (e: React.DragEvent, node: SystemTreeNode) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverNodeId !== node.node_id) {
      setDragOverNodeId(node.node_id);
    }
  };

  const handleDragLeaveNode = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDropNode = (e: React.DragEvent, targetNode: SystemTreeNode) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverNodeId(null);
    if (!draggedNodeId || draggedNodeId === targetNode.node_id) return;

    StorageEngine.dragAndDropSystemTree(draggedNodeId, targetNode.node_id, currentUser?.user_id);
    setDraggedNodeId(null);
    if (onTreeUpdated) onTreeUpdated();
  };

  const handleDragEndNode = (e: React.DragEvent) => {
    e.stopPropagation();
    setDraggedNodeId(null);
    setDragOverNodeId(null);
  };

  const expandAll = () => {
    const all: Record<string, boolean> = {};
    const traverse = (list: SystemTreeNode[]) => {
      list.forEach((n) => {
        all[n.node_id] = true;
        if (n.children) traverse(n.children);
      });
    };
    traverse(nodes);
    setExpandedNodes(all);
  };

  const collapseAll = () => {
    setExpandedNodes({});
  };

  const handlePinSystem = (node: SystemTreeNode) => {
    if (!currentUser) {
      alert('로그인이 필요한 기능입니다.');
      return;
    }
    if (!node.url) return;

    StorageEngine.addBookmark(currentUser.user_id, node.title, node.url, true);
    alert(`[${node.title}] 시스템이 상단 핀 고정에 추가되었습니다.`);
    if (onPinAdded) onPinAdded();
  };

  const handleReorderNode = (e: React.MouseEvent, nodeId: string, direction: 'UP' | 'DOWN') => {
    e.stopPropagation();
    StorageEngine.reorderSystemTree(nodeId, direction, currentUser?.user_id);
    if (onTreeUpdated) onTreeUpdated();
  };

  const handleDeleteNode = (node: SystemTreeNode) => {
    const isFolder = node.url === null;
    const msg = isFolder
      ? `[${node.title}] 카테고리(폴더)와 하위 시스템 항목이 모두 삭제됩니다. 삭제하시겠습니까?`
      : `[${node.title}] 시스템 항목을 삭제하시겠습니까?`;

    if (confirm(msg)) {
      const tree = StorageEngine.getSystemTree(currentUser?.user_id);
      const deleteRecursive = (list: SystemTreeNode[]): SystemTreeNode[] => {
        return list
          .filter((n) => n.node_id !== node.node_id)
          .map((n) => ({
            ...n,
            children: n.children ? deleteRecursive(n.children) : undefined,
          }));
      };
      const updated = deleteRecursive(tree);
      StorageEngine.saveSystemTree(updated, currentUser?.user_id);
      if (onTreeUpdated) onTreeUpdated();
    }
  };

  // Filter helper
  const filterNodes = (list: SystemTreeNode[]): SystemTreeNode[] => {
    if (!searchTerm.trim()) return list;
    const term = searchTerm.toLowerCase();

    return list.reduce<SystemTreeNode[]>((acc, node) => {
      const matchesTitle = node.title.toLowerCase().includes(term);
      const filteredChildren = node.children ? filterNodes(node.children) : [];

      if (matchesTitle || filteredChildren.length > 0) {
        acc.push({
          ...node,
          children: filteredChildren,
        });
      }
      return acc;
    }, []);
  };

  const filteredTree = filterNodes(nodes);

  const renderNode = (node: SystemTreeNode, level = 0) => {
    const hasChildren = Boolean(node.children && node.children.length > 0);
    const isFolder = node.url === null || hasChildren;
    const isExpanded = Boolean(expandedNodes[node.node_id] || searchTerm.trim().length > 0);
    const isSelected = selectedNodeId === node.node_id;
    const isDragging = draggedNodeId === node.node_id;
    const isDragOver = dragOverNodeId === node.node_id;

    return (
      <div key={node.node_id} className="select-none">
        <div
          draggable={Boolean(currentUser)}
          onDragStart={(e) => handleDragStartNode(e, node)}
          onDragOver={(e) => handleDragOverNode(e, node)}
          onDragLeave={handleDragLeaveNode}
          onDrop={(e) => handleDropNode(e, node)}
          onDragEnd={handleDragEndNode}
          className={`flex items-center justify-between py-3 px-4 rounded-2xl transition-all ${
            isDragging ? 'opacity-30 scale-95 border-dashed border-sky-400 bg-sky-50/40' : ''
          } ${
            isDragOver ? 'border-2 border-indigo-500 bg-indigo-50/90 shadow-md scale-[1.01] ring-2 ring-indigo-300 z-10' : ''
          } ${
            isSelected && !isDragOver
              ? 'bg-indigo-100/90 border border-indigo-300 ring-2 ring-indigo-500/20 text-indigo-950 font-black mb-1.5 shadow-xs'
              : level === 0 && !isDragOver
              ? 'bg-slate-100/80 hover:bg-slate-200/90 mb-1.5 font-bold text-slate-900 text-base'
              : !isDragOver
              ? 'hover:bg-sky-50/80 text-slate-700 text-sm sm:text-base font-medium mb-1'
              : ''
          }`}
          style={{ paddingLeft: `${Math.max(16, level * 24)}px` }}
        >
          <div
            onClick={() => {
              if (isFolder) toggleExpand(node.node_id);
              if (onSelectCategoryNode) onSelectCategoryNode(node);
            }}
            className="flex items-center gap-2.5 flex-1 cursor-pointer py-1 overflow-hidden"
          >
            {Boolean(currentUser) && (
              <div 
                className="p-1 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing flex-shrink-0"
                title="드래그하여 순서 조정"
              >
                <GripVertical className="w-4.5 h-4.5" />
              </div>
            )}
            {isFolder ? (
              <>
                <button className="text-slate-400 hover:text-slate-600 p-1 rounded-lg">
                  {isExpanded ? <ChevronDown className="w-5 h-5" /> : <ChevronRight className="w-5 h-5" />}
                </button>
                {isExpanded ? (
                  <FolderOpen className="w-5 h-5 text-sky-600 flex-shrink-0" />
                ) : (
                  <Folder className="w-5 h-5 text-sky-500 flex-shrink-0" />
                )}
                <span className="truncate text-base sm:text-lg font-bold">{node.title}</span>
                {node.children && (
                  <span className="text-xs bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full font-extrabold">
                    {node.children.length}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="w-5 h-5 flex items-center justify-center text-slate-300 text-base font-bold">└</span>
                <Sparkles className="w-4.5 h-4.5 text-sky-500 flex-shrink-0" />
                <span className="truncate text-sm sm:text-base hover:text-sky-600 font-semibold">{node.title}</span>
              </>
            )}
          </div>

          {/* Personal Tree Edit & Add & Delete & Reorder buttons (50% larger) */}
          <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100">
            {Boolean(currentUser) && (
              <>
                <button
                  onClick={(e) => handleReorderNode(e, node.node_id, 'UP')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="위로 이동"
                >
                  <ArrowUp className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => handleReorderNode(e, node.node_id, 'DOWN')}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="아래로 이동"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setModalMode('ADD_CHILD');
                    setSelectedParentId(node.node_id);
                    setEditingNode(null);
                    setIsTreeModalOpen(true);
                  }}
                  className="px-2.5 py-1 rounded-xl text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-1 shadow-xs"
                  title="하위 항목(3뎁스 등) 추가"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>하위 추가</span>
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setModalMode('EDIT');
                    setSelectedParentId(null);
                    setEditingNode(node);
                    setIsTreeModalOpen(true);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-sky-600 hover:bg-sky-100 transition-colors"
                  title="명칭/URL 수정"
                >
                  <Pencil className="w-4 h-4" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNode(node);
                  }}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-100 transition-colors"
                  title="삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </>
            )}

            {!isFolder && node.url && (
              <>
                {(node.auth_id || node.auth_password) ? (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setViewingAuthNode(node);
                      setIsAuthPwRevealed(false);
                      setCopiedField(null);
                    }}
                    title="저장된 로그인정보 (ID/비밀번호) 확인 및 복사"
                    className="inline-flex items-center gap-1 px-2 py-1 rounded-xl text-xs font-bold bg-amber-100 text-amber-900 hover:bg-amber-200 border border-amber-300 shadow-2xs transition-colors cursor-pointer"
                  >
                    <Key className="w-3.5 h-3.5 text-amber-700" />
                    <span className="hidden sm:inline">로그인정보</span>
                  </button>
                ) : (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEditingNode(node);
                      setModalMode('EDIT');
                      setSelectedParentId(null);
                      setIsTreeModalOpen(true);
                    }}
                    title="로그인정보 (ID/PW) 추가 등록"
                    className="p-1.5 text-slate-300 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors"
                  >
                    <Key className="w-4 h-4" />
                  </button>
                )}

                <button
                  onClick={() => handlePinSystem(node)}
                  title="상단 핀 고정 추가"
                  className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
                >
                  <Pin className="w-4.5 h-4.5" />
                </button>
                <a
                  href={node.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-sky-600 hover:text-white hover:bg-sky-600 bg-sky-50 border border-sky-200 px-3 py-1.5 rounded-xl transition-all ml-1 shadow-xs"
                >
                  <span>접속</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </>
            )}
          </div>
        </div>

        {isFolder && isExpanded && node.children && node.children.length > 0 && (
          <div className="mt-1 space-y-1 border-l-2 border-slate-200/80 ml-5 pl-2">
            {node.children.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  const handleCopyText = (text: string, field: 'ID' | 'PW') => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200 shadow-sm">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-sky-50 rounded-2xl">
            <Layers className="w-6 h-6 text-sky-600" />
          </div>
          <div>
            <h2 className="font-extrabold text-slate-900 text-xl">업무 시스템 (Tree View)</h2>
            <p className="text-xs sm:text-sm text-slate-500">부서 내 입시 및 면접 시스템 계층별 접속 포털</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
          {Boolean(currentUser) && (
            <button
              onClick={() => {
                setModalMode('ADD_FOLDER');
                setSelectedParentId(null);
                setEditingNode(null);
                setIsTreeModalOpen(true);
              }}
              className="text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-xl shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>카테고리 추가</span>
            </button>
          )}

          <button
            onClick={expandAll}
            className="text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors"
          >
            전체 펼치기
          </button>
          <button
            onClick={collapseAll}
            className="text-xs sm:text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 px-3.5 py-2 rounded-xl transition-colors"
          >
            전체 접기
          </button>
        </div>
      </div>

      {Boolean(currentUser) && (
        <div className="mb-4 text-xs sm:text-sm text-slate-600 bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 flex items-center gap-2 font-medium">
          <GripVertical className="w-4 h-4 text-indigo-600" />
          <span>트리 메뉴의 항목을 <strong>드래그앤드롭(Drag &amp; Drop)</strong>하여 순서를 변경할 수 있습니다.</span>
        </div>
      )}

      <div className="relative mb-5">
        <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="시스템명 또는 하위 메뉴 검색..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-slate-50/60 shadow-sm"
        />
      </div>

      <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1">
        {filteredTree.length > 0 ? (
          filteredTree.map((node) => renderNode(node))
        ) : nodes.length === 0 ? (
          <div className="text-center py-12 px-6 rounded-3xl bg-slate-50/70 border-2 border-dashed border-slate-200 space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto shadow-xs">
              <Layers className="w-7 h-7" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800">등록된 업무 시스템(Tree View)이 없습니다</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                처음 가입 시 개인 업무 포털의 업무시스템은 비어 있는 상태에서 시작됩니다.<br />
                아래 <strong>[+ 카테고리 추가]</strong> 버튼을 눌러 나만의 업무 시스템 트리를 자유롭게 구성해 보세요!
              </p>
            </div>
            {Boolean(currentUser) && (
              <button
                onClick={() => {
                  setModalMode('ADD_FOLDER');
                  setSelectedParentId(null);
                  setEditingNode(null);
                  setIsTreeModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>첫 카테고리(폴더) 추가하기</span>
              </button>
            )}
          </div>
        ) : (
          <div className="text-center py-10 text-slate-400 text-sm">
            검색 결과와 일치하는 업무 시스템이 없습니다.
          </div>
        )}
      </div>

      <SystemTreeNodeModal
        isOpen={isTreeModalOpen}
        mode={modalMode}
        parentId={selectedParentId}
        initialData={editingNode}
        userId={currentUser?.user_id}
        onClose={() => setIsTreeModalOpen(false)}
        onSuccess={() => {
          if (selectedParentId) {
            setExpandedNodes((prev) => ({ ...prev, [selectedParentId]: true }));
          }
          if (onTreeUpdated) onTreeUpdated();
        }}
        onDelete={(nodeId) => {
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
          if (onTreeUpdated) onTreeUpdated();
        }}
      />

      {viewingAuthNode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-150 space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 bg-amber-100 rounded-2xl text-amber-800 shadow-xs">
                  <Key className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-lg">{viewingAuthNode.title}</h3>
                  <p className="text-xs text-slate-500">저장된 로그인 계정 정보 (Private)</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingAuthNode(null)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-xl hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 bg-amber-50/40 p-4 rounded-2xl border border-amber-200/80">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-amber-700" />
                  <span>로그인 ID (아이디)</span>
                </label>
                <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200">
                  <span className="font-mono font-bold text-sm text-slate-900 truncate">
                    {viewingAuthNode.auth_id || '(미등록)'}
                  </span>
                  {viewingAuthNode.auth_id && (
                    <button
                      type="button"
                      onClick={() => handleCopyText(viewingAuthNode.auth_id!, 'ID')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      {copiedField === 'ID' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-black">복사됨!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                          <span>ID 복사</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Key className="w-3.5 h-3.5 text-amber-700" />
                    <span>로그인 비밀번호 (PW)</span>
                  </label>
                  {viewingAuthNode.auth_password && (
                    <button
                      type="button"
                      onClick={() => setIsAuthPwRevealed(!isAuthPwRevealed)}
                      className="text-xs text-slate-500 hover:text-slate-800 font-semibold flex items-center gap-1"
                    >
                      {isAuthPwRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                      <span>{isAuthPwRevealed ? '숨기기' : '보기'}</span>
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 bg-white px-3.5 py-2.5 rounded-xl border border-slate-200">
                  <span className="font-mono font-bold text-sm text-slate-900 truncate">
                    {viewingAuthNode.auth_password
                      ? isAuthPwRevealed
                        ? viewingAuthNode.auth_password
                        : '••••••••••••'
                      : '(미등록)'}
                  </span>
                  {viewingAuthNode.auth_password && (
                    <button
                      type="button"
                      onClick={() => handleCopyText(viewingAuthNode.auth_password!, 'PW')}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
                    >
                      {copiedField === 'PW' ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-700 font-black">복사됨!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5 text-slate-500" />
                          <span>PW 복사</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  const target = viewingAuthNode;
                  setViewingAuthNode(null);
                  setEditingNode(target);
                  setModalMode('EDIT');
                  setSelectedParentId(null);
                  setIsTreeModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>로그인정보 수정/삭제</span>
              </button>

              <div className="flex items-center gap-2">
                {viewingAuthNode.url && (
                  <a
                    href={viewingAuthNode.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-sky-600 hover:bg-sky-700 shadow-xs transition-colors"
                  >
                    <span>접속하기</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setViewingAuthNode(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
