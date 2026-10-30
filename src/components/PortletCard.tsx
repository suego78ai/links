import React from 'react';
import { PublicLink } from '@/lib/types';
import { 
  ExternalLink, 
  Tag, 
  Globe, 
  GraduationCap, 
  Briefcase, 
  Layers, 
  Bookmark, 
  Pin,
  Pencil,
  Trash2,
  GripVertical
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { StorageEngine } from '@/lib/storage';

interface PortletCardProps {
  link: PublicLink;
  categoryIcon?: string;
  onEdit?: (link: PublicLink) => void;
  onDelete?: (linkId: string) => void;
  draggable?: boolean;
  onDragStart?: (e: React.DragEvent, linkId: string) => void;
  onDragOver?: (e: React.DragEvent, linkId: string) => void;
  onDragLeave?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent, linkId: string) => void;
  onDragEnd?: (e: React.DragEvent) => void;
  isDragging?: boolean;
  isDragOver?: boolean;
}

export default function PortletCard({ 
  link, 
  categoryIcon, 
  onEdit, 
  onDelete,
  draggable = true,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
  onDragEnd,
  isDragging = false,
  isDragOver = false
}: PortletCardProps) {
  const { currentUser } = useAuth();

  const getIcon = () => {
    switch (categoryIcon?.toLowerCase()) {
      case 'globe':
        return <Globe className="w-7 h-7 text-sky-600" />;
      case 'graduationcap':
      case 'graduation-cap':
        return <GraduationCap className="w-7 h-7 text-emerald-600" />;
      case 'briefcase':
        return <Briefcase className="w-7 h-7 text-indigo-600" />;
      default:
        return <Layers className="w-7 h-7 text-purple-600" />;
    }
  };

  const handleQuickAddBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!currentUser) {
      alert('로그인이 필요한 기능입니다.');
      return;
    }
    StorageEngine.addBookmark(currentUser.user_id, link.title, link.url, false);
    alert(`[${link.title}] 링크가 My 즐겨찾기에 추가되었습니다!`);
  };

  return (
    <div 
      draggable={draggable}
      onDragStart={(e) => onDragStart?.(e, link.link_id)}
      onDragOver={(e) => onDragOver?.(e, link.link_id)}
      onDragLeave={onDragLeave}
      onDrop={(e) => onDrop?.(e, link.link_id)}
      onDragEnd={onDragEnd}
      className={`group relative bg-white rounded-3xl p-5 sm:p-6 border transition-all duration-200 flex flex-col justify-between min-h-[220px] select-none cursor-grab active:cursor-grabbing shadow-sm hover:shadow-2xl ${
        isDragging ? 'opacity-30 scale-95 border-dashed border-sky-400 bg-sky-50/40 shadow-inner' : ''
      } ${
        isDragOver ? 'border-2 border-sky-500 bg-sky-50/60 shadow-xl scale-[1.03] ring-4 ring-sky-200/50 z-20' : 'border-slate-200 hover:border-sky-400'
      }`}
    >
      <div>
        {/* Card Header: Drag Handle, Icon & Action buttons */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <div 
              className="p-1.5 rounded-lg text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 transition-colors"
              title="드래그하여 순서 변경"
            >
              <GripVertical className="w-5 h-5" />
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 group-hover:bg-sky-50 group-hover:border-sky-100 transition-colors shadow-xs">
              {getIcon()}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {currentUser?.status === 'ACTIVE' && (
              <button
                onClick={handleQuickAddBookmark}
                title="My 즐겨찾기에 추가"
                className="p-2 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-xl transition-colors"
              >
                <Bookmark className="w-5 h-5" />
              </button>
            )}

            {currentUser?.role === 'ADMIN' && onEdit && onDelete && (
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-xl p-1">
                <button
                  onClick={() => onEdit(link)}
                  className="p-1.5 text-slate-500 hover:text-sky-600 rounded-lg hover:bg-white transition-colors"
                  title="수정"
                >
                  <Pencil className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onDelete(link.link_id)}
                  className="p-1.5 text-slate-500 hover:text-rose-600 rounded-lg hover:bg-white transition-colors"
                  title="삭제"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title (50% larger) */}
        <h3 className="font-extrabold text-slate-900 text-lg sm:text-xl group-hover:text-sky-600 transition-colors line-clamp-1 mb-2">
          {link.title}
        </h3>

        {/* Description (50% larger) */}
        <p className="text-sm text-slate-500 leading-relaxed line-clamp-2 mb-5">
          {link.description || '부서 전용 업무 포틀릿 링크 서비스입니다.'}
        </p>
      </div>

      {/* Card Footer: Owner Tag & Visit Button (50% larger) */}
      <div className="pt-4 border-t border-slate-100 flex items-center justify-between gap-3 mt-auto">
        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 bg-slate-100 px-3 py-1.5 rounded-xl">
          <Tag className="w-3.5 h-3.5 text-slate-400" />
          {link.owner_tag || '공통'}
        </span>

        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 text-sm font-bold text-sky-600 hover:text-white hover:bg-sky-600 bg-sky-50 px-4 py-2 rounded-xl transition-all shadow-xs"
        >
          <span>접속하기</span>
          <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
