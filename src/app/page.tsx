'use client';

import React, { useState, useEffect } from 'react';
import { Category, PublicLink } from '@/lib/types';
import { StorageEngine } from '@/lib/storage';
import PortletCard from '@/components/PortletCard';
import { PublicLinkModal, CategoryModal } from '@/components/AdminModals';
import { useAuth } from '@/context/AuthContext';
import { 
  Search, 
  Plus, 
  Layers, 
  Globe, 
  GraduationCap, 
  Briefcase, 
  Building2,
  Sparkles,
  ArrowRight,
  ShieldAlert,
  Pencil,
  ChevronLeft,
  ChevronRight,
  GripVertical
} from 'lucide-react';
import Link from 'next/link';

export default function HomePage() {
  const { currentUser } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [publicLinks, setPublicLinks] = useState<PublicLink[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Admin Modal state
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [editingLink, setEditingLink] = useState<PublicLink | null>(null);

  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  // Drag and Drop State
  const [draggedLinkId, setDraggedLinkId] = useState<string | null>(null);
  const [dragOverLinkId, setDragOverLinkId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setCategories(StorageEngine.getCategories());
    setPublicLinks(StorageEngine.getPublicLinks());
  };

  const handleDragStart = (e: React.DragEvent, linkId: string) => {
    setDraggedLinkId(linkId);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', linkId);
  };

  const handleDragOver = (e: React.DragEvent, linkId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverLinkId !== linkId) {
      setDragOverLinkId(linkId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetLinkId: string) => {
    e.preventDefault();
    setDragOverLinkId(null);
    if (!draggedLinkId || draggedLinkId === targetLinkId) return;

    const allLinks = StorageEngine.getPublicLinks();
    const draggedIdx = allLinks.findIndex((l) => l.link_id === draggedLinkId);
    const targetIdx = allLinks.findIndex((l) => l.link_id === targetLinkId);

    if (draggedIdx !== -1 && targetIdx !== -1) {
      const [draggedItem] = allLinks.splice(draggedIdx, 1);
      allLinks.splice(targetIdx, 0, draggedItem);

      allLinks.forEach((l, idx) => {
        l.order_index = idx + 1;
      });

      StorageEngine.savePublicLinks(allLinks);
      setPublicLinks(allLinks);
    }
    setDraggedLinkId(null);
  };

  const handleDragEnd = () => {
    setDraggedLinkId(null);
    setDragOverLinkId(null);
  };

  const handleReorderCategory = (e: React.MouseEvent, categoryId: string, direction: 'UP' | 'DOWN') => {
    e.stopPropagation();
    StorageEngine.reorderCategories(categoryId, direction);
    loadData();
  };

  const handleOpenAddCategory = () => {
    setEditingCategory(null);
    setIsCategoryModalOpen(true);
  };

  const handleOpenEditCategory = (e: React.MouseEvent, cat: Category) => {
    e.stopPropagation();
    setEditingCategory(cat);
    setIsCategoryModalOpen(true);
  };

  const handleDeleteCategory = (categoryId: string) => {
    const cats = StorageEngine.getCategories().filter((c) => c.category_id !== categoryId);
    const links = StorageEngine.getPublicLinks().filter((l) => l.category_id !== categoryId);
    StorageEngine.saveCategories(cats);
    StorageEngine.savePublicLinks(links);
    if (selectedCategory === categoryId) setSelectedCategory('ALL');
    loadData();
  };

  const handleEditLink = (link: PublicLink) => {
    setEditingLink(link);
    setIsLinkModalOpen(true);
  };

  const handleDeleteLink = (linkId: string) => {
    if (confirm('정말 이 포틀릿 링크를 삭제하시겠습니까?')) {
      const links = StorageEngine.getPublicLinks().filter((l) => l.link_id !== linkId);
      StorageEngine.savePublicLinks(links);
      loadData();
    }
  };

  // Filter links
  const filteredLinks = publicLinks.filter((link) => {
    const matchesCategory = selectedCategory === 'ALL' || link.category_id === selectedCategory;
    const matchesSearch =
      searchTerm.trim() === '' ||
      link.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      link.owner_tag.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-8">
      
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 via-sky-950 to-blue-900 text-white p-8 sm:p-10 shadow-2xl">
        <div className="absolute -right-10 -bottom-10 w-80 h-80 bg-sky-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-500/20 text-sky-300 border border-sky-400/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>main - 부서 맞춤형 포틀릿 포털 v1.0</span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
            부서 업무 시스템 &amp; 대외 링크를 <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-blue-200">
              한곳에서 스마트하게 관리하세요
            </span>
          </h1>

          <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
            파편화된 업무 사이트를 카테고리별 포틀릿으로 제공합니다. 로그인 시 개인 업무 대시보드(My Workspace)와 트리 구조 시스템 포털 이용이 가능합니다.
          </p>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <Link
              href="/workspace"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-900 bg-white hover:bg-sky-50 transition-all shadow-md hover:scale-105"
            >
              <span>My Workspace 바로가기</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            {!currentUser && (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-sky-200 hover:text-white bg-sky-900/60 hover:bg-sky-800/80 border border-sky-400/30 transition-all"
              >
                <span>로그인하고 전체 시스템 이용</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Control Bar: Search & Category Tabs & Admin Add Actions */}
      <div className="space-y-4">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('ALL')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === 'ALL'
                  ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
                  : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
              }`}
            >
              전체 보기 ({publicLinks.length})
            </button>

            {categories.map((cat) => {
              const count = publicLinks.filter((l) => l.category_id === cat.category_id).length;
              const isSelected = selectedCategory === cat.category_id;
              return (
                <div
                  key={cat.category_id}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                    isSelected
                      ? 'bg-sky-600 text-white shadow-md shadow-sky-500/20'
                      : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                  }`}
                  onClick={() => setSelectedCategory(cat.category_id)}
                >
                  <span>{cat.name}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      isSelected ? 'bg-sky-700 text-sky-100' : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {count}
                  </span>

                  {currentUser?.role === 'ADMIN' && (
                    <div className="flex items-center gap-0.5 ml-1">
                      <button
                        onClick={(e) => handleReorderCategory(e, cat.category_id, 'UP')}
                        className={`p-0.5 rounded hover:bg-black/10 transition-colors ${
                          isSelected ? 'text-sky-100 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                        }`}
                        title="왼쪽(앞)으로 순서 이동"
                      >
                        <ChevronLeft className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleReorderCategory(e, cat.category_id, 'DOWN')}
                        className={`p-0.5 rounded hover:bg-black/10 transition-colors ${
                          isSelected ? 'text-sky-100 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                        }`}
                        title="오른쪽(뒤)으로 순서 이동"
                      >
                        <ChevronRight className="w-3 h-3" />
                      </button>
                      <button
                        onClick={(e) => handleOpenEditCategory(e, cat)}
                        className={`p-0.5 rounded hover:bg-black/10 transition-colors ${
                          isSelected ? 'text-sky-100 hover:text-white' : 'text-slate-400 hover:text-slate-700'
                        }`}
                        title="카테고리 명칭 수정"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={handleOpenAddCategory}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-1.5 whitespace-nowrap"
                title="새 카테고리 추가"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>카테고리 추가</span>
              </button>
            )}
          </div>

          {/* Search Input & Admin Add Link */}
          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="사이트명, 설명, 담당자 태그 검색..."
                className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 bg-white"
              />
            </div>

            {currentUser?.role === 'ADMIN' && (
              <button
                onClick={() => {
                  setEditingLink(null);
                  setIsLinkModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-sky-600 hover:bg-sky-700 shadow-sm transition-all whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                <span>포틀릿 추가</span>
              </button>
            )}
          </div>

        </div>
      </div>

      {/* Drag & Drop Guidance */}
      <div className="flex items-center justify-between text-xs text-slate-500 px-1">
        <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 bg-slate-100/80 px-3 py-1.5 rounded-lg border border-slate-200/80">
          <GripVertical className="w-4 h-4 text-sky-600 animate-pulse" />
          <span>포틀릿 카드를 마우스로 <strong>드래그앤드롭(Drag &amp; Drop)</strong>하여 순서를 자유롭게 조정하세요.</span>
        </span>
        <span className="hidden sm:inline-block text-[11px] text-slate-400">
          총 {filteredLinks.length}개 포틀릿 표시 중
        </span>
      </div>

      {/* Portlet Cards Grid (3~4 columns responsive) */}
      {filteredLinks.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredLinks.map((link) => {
            const category = categories.find((c) => c.category_id === link.category_id);
            return (
              <PortletCard
                key={link.link_id}
                link={link}
                categoryIcon={category?.icon_name}
                onEdit={handleEditLink}
                onDelete={handleDeleteLink}
                draggable={true}
                onDragStart={handleDragStart}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onDragEnd={handleDragEnd}
                isDragging={draggedLinkId === link.link_id}
                isDragOver={dragOverLinkId === link.link_id}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-slate-400">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-slate-800 text-base mb-1">등록된 포틀릿 카드가 없습니다</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            조건에 부합하는 링크가 없거나 아직 등록되지 않았습니다. 관리자 계정으로 포틀릿 링크를 등록할 수 있습니다.
          </p>
        </div>
      )}

      {/* Admin Link Modal */}
      <PublicLinkModal
        isOpen={isLinkModalOpen}
        categories={categories}
        initialData={editingLink}
        onClose={() => setIsLinkModalOpen(false)}
        onSuccess={loadData}
      />

      {/* Admin Category Modal */}
      <CategoryModal
        isOpen={isCategoryModalOpen}
        initialData={editingCategory}
        onClose={() => setIsCategoryModalOpen(false)}
        onSuccess={loadData}
        onDelete={handleDeleteCategory}
      />

    </div>
  );
}
