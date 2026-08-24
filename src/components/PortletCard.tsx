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
        return <Globe className="w-5 h-5 text-sky-600" />;
      case 'graduationcap':
      case 'graduation-cap':
        return <GraduationCap className="w-5 h-5 text-emerald-600" />;
      case 'briefcase':
        return <Briefcase className="w-5 h-5 text-indigo-600" />;
      default:
        return <Layers className="w-5 h-5 text-purple-600" />;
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
      className={`group relative bg-white rounded-2xl p-5 border transition-all duration-200 flex flex-col justify-between h-full select-none cursor-grab active:cursor-grabbing ${
        isDragging ? 'opacity-30 scale-95 border-dashed border-sky-400 bg-sky-50/40 shadow-inner' : ''
      } ${
        isDragOver ? 'border-2 border-sky-500 bg-sky-50/60 shadow-xl scale-[1.03] ring-4 ring-sky-200/50 z-20' : 'border-slate-200 shadow-sm hover:shadow-xl hover:border-sky-300'
      }`}
    >
      <div>
        {/* Card Header: Drag Handle, Icon & Action buttons */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-2">
            <div 
              className="p-1 rounded text-slate-300 group-hover:text-slate-500 hover:bg-slate-100 transition-colors"
              title="드래그하여 순서 변경"
            >
              <GripVertical className="w-4 h-4" />
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 group-hover:bg-sky-50 group-hover:border-sky-100 transition-colors">
              {getIcon()}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {currentUser?.status === 'ACTIVE' && (
              <button
                onClick={handleQuickAddBookmark}
                title="My 즐겨찾기에 추가"
                className="p-1.5 text-slate-400 hover:text-amber-500 hover:bg-amber-50 rounded-lg transition-colors"
              >
                <Bookmark className="w-4 h-4" />
              </button>
            )}

            {currentUser?.role === 'ADMIN' && onEdit && onDelete && (
              <div className="flex items-center gap-1 bg-slate-50 border border-slate-200 rounded-lg p-0.5">
                <button
                  onClick={() => onEdit(link)}
                  className="p-1 text-slate-500 hover:text-sky-600 rounded"
                  title="수정"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onDelete(link.link_id)}
                  className="p-1 text-slate-500 hover:text-rose-600 rounded"
                  title="삭제"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-slate-900 text-base group-hover:text-sky-600 transition-colors line-clamp-1 mb-1.5">
          {link.title}
        </h3>

        {/* Description */}
        <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">
          {link.description || '부서 전용 업무 포틀릿 링크 서비스입니다.'}
        </p>
      </div>

      {/* Card Footer: Owner Tag & Visit Button */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-auto">
        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
          <Tag className="w-3 h-3 text-slate-400" />
          {link.owner_tag || '공통'}
        </span>

        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 hover:bg-sky-50 px-3 py-1.5 rounded-lg transition-colors"
        >
          <span>접속하기</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
