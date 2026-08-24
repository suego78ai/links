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
  GripVertical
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
          className={`flex items-center justify-between py-2 px-3 rounded-xl transition-all ${
            isDragging ? 'opacity-30 scale-95 border-dashed border-sky-400 bg-sky-50/40' : ''
          } ${
            isDragOver ? 'border-2 border-indigo-500 bg-indigo-50/90 shadow-md scale-[1.01] ring-2 ring-indigo-300 z-10' : ''
          } ${
            isSelected && !isDragOver
              ? 'bg-indigo-100/90 border border-indigo-300 ring-2 ring-indigo-500/20 text-indigo-950 font-bold mb-1 shadow-xs'
              : level === 0 && !isDragOver
              ? 'bg-slate-100/70 hover:bg-slate-200/80 mb-1 font-semibold text-slate-900'
              : !isDragOver
              ? 'hover:bg-sky-50/80 text-slate-700 text-sm'
              : ''
          }`}
          style={{ paddingLeft: `${Math.max(12, level * 20)}px` }}
        >
          <div
            onClick={() => {
              if (isFolder) toggleExpand(node.node_id);
              if (onSelectCategoryNode) onSelectCategoryNode(node);
            }}
            className="flex items-center gap-2 flex-1 cursor-pointer py-0.5 overflow-hidden"
          >
            {Boolean(currentUser) && (
              <div 
                className="p-0.5 text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing flex-shrink-0"
                title="드래그하여 순서 조정"
              >
                <GripVertical className="w-3.5 h-3.5" />
              </div>
            )}
            {isFolder ? (
              <>
                <button className="text-slate-400 hover:text-slate-600 p-0.5 rounded">
                  {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
                {isExpanded ? (
                  <FolderOpen className="w-4 h-4 text-sky-600 flex-shrink-0" />
                ) : (
                  <Folder className="w-4 h-4 text-sky-500 flex-shrink-0" />
                )}
                <span className="truncate">{node.title}</span>
                {node.children && (
                  <span className="text-[10px] bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded-full font-bold">
                    {node.children.length}
                  </span>
                )}
              </>
            ) : (
              <>
                <span className="w-4 h-4 flex items-center justify-center text-slate-300">└</span>
                <Sparkles className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                <span className="truncate hover:text-sky-600">{node.title}</span>
              </>
            )}
          </div>

          {/* Personal Tree Edit & Add & Delete & Reorder buttons */}
          <div className="flex items-center gap-1 opacity-90 group-hover:opacity-100">
            {Boolean(currentUser) && (
              <>
                <button
                  onClick={(e) => handleReorderNode(e, node.node_id, 'UP')}
                  className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="위로 이동"
                >
                  <ArrowUp className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={(e) => handleReorderNode(e, node.node_id, 'DOWN')}
                  className="p-1 rounded text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                  title="아래로 이동"
                >
                  <ArrowDown className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setModalMode('ADD_CHILD');
                    setSelectedParentId(node.node_id);
                    setEditingNode(null);
                    setIsTreeModalOpen(true);
                  }}
                  className="px-1.5 py-0.5 rounded text-[11px] font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-0.5"
                  title="하위 항목(3뎁스 등) 추가"
                >
                  <Plus className="w-3 h-3" />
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
                  className="p-1 rounded text-slate-400 hover:text-sky-600 hover:bg-sky-100 transition-colors"
                  title="명칭/URL 수정"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteNode(node);
                  }}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-100 transition-colors"
                  title="삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </>
            )}

            {!isFolder && node.url && (
              <>
                <button
                  onClick={() => handlePinSystem(node)}
                  title="상단 핀 고정 추가"
                  className="p-1 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-md transition-colors"
                >
                  <Pin className="w-3.5 h-3.5" />
                </button>
                <a
                  href={node.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-sky-600 hover:text-sky-700 bg-white hover:bg-sky-100 border border-slate-200 px-2 py-1 rounded-lg transition-colors ml-1"
                >
                  <span>접속</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </>
            )}
          </div>
        </div>

        {/* Render Folder Children */}
        {isFolder && isExpanded && node.children && node.children.length > 0 && (
          <div className="mt-0.5 space-y-0.5 border-l-2 border-slate-200/60 ml-4 pl-1">
            {node.children.map((child) => renderNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-sky-50 rounded-xl">
            <Layers className="w-5 h-5 text-sky-600" />
          </div>
          <div>
            <h2 className="font-bold text-slate-900 text-lg">업무 시스템 (Tree View)</h2>
            <p className="text-xs text-slate-500">부서 내 입시 및 면접 시스템 계층별 접속 포털</p>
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
              className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 px-3 py-1.5 rounded-lg shadow-xs transition-colors flex items-center gap-1"
              title="새 최상위 카테고리/폴더 추가"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>카테고리 추가</span>
            </button>
          )}

          <button
            onClick={expandAll}
            className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            전체 펼치기
          </button>
          <button
            onClick={collapseAll}
            className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 rounded-lg transition-colors"
          >
            전체 접기
          </button>
        </div>
      </div>

      {/* Drag & Drop Notice */}
      {Boolean(currentUser) && (
        <div className="mb-3 text-[11px] text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200/70 flex items-center gap-1.5">
          <GripVertical className="w-3.5 h-3.5 text-indigo-600" />
          <span>트리 메뉴의 항목을 마우스로 <strong>드래그앤드롭(Drag &amp; Drop)</strong>하여 카테고리 및 시스템 순서를 위치 변경할 수 있습니다.</span>
        </div>
      )}

      {/* Search Input */}
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="시스템명 또는 하위 메뉴 검색..."
          className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-slate-50/50"
        />
      </div>

      {/* Tree Content */}
      <div className="space-y-1 max-h-[600px] overflow-y-auto pr-1">
        {filteredTree.length > 0 ? (
          filteredTree.map((node) => renderNode(node))
        ) : (
          <div className="text-center py-10 text-slate-400 text-sm">
            검색 결과와 일치하는 업무 시스템이 없습니다.
          </div>
        )}
      </div>

      {/* System Tree Node Modal */}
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

    </div>
  );
}
