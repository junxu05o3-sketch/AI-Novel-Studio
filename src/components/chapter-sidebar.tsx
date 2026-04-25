'use client';

import { useState, useRef } from 'react';
import { createChapter, renameChapter } from '@/actions/chapter-actions';
import { Chapter } from '@prisma/client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Plus, FileText, Pencil } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ChapterSidebar({ bookId, initialChapters }: { bookId: string, initialChapters: Chapter[] }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isCreating, setIsCreating] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleCreate = async () => {
    setIsCreating(true);
    try {
      const chapter = await createChapter(bookId, '未命名章节');
      // Auto-start renaming the new chapter
      setEditingId(chapter.id);
      setEditingTitle('未命名章节');
      setTimeout(() => inputRef.current?.select(), 50);
    } finally {
      setIsCreating(false);
    }
  };

  const startEdit = (e: React.MouseEvent, chapter: Chapter) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingId(chapter.id);
    setEditingTitle(chapter.title);
    setTimeout(() => {
      inputRef.current?.select();
    }, 50);
  };

  const handleSave = async () => {
    if (!editingId || saving) return;
    setSaving(true);
    try {
      await renameChapter(editingId, bookId, editingTitle || '未命名章节');
    } finally {
      setSaving(false);
      setEditingId(null);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSave();
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <div className="flex flex-col h-full py-4 relative">
      <div className="px-4 pb-4 flex justify-between items-center group">
        <span className="text-xs font-semibold text-neutral-500 uppercase tracking-wider">目录</span>
        <button 
          onClick={handleCreate}
          disabled={isCreating}
          className="text-neutral-500 hover:text-neutral-200 transition-colors disabled:opacity-50"
          title="新建章节"
        >
          <Plus size={16} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-0.5">
        {initialChapters.length === 0 ? (
          <div className="px-2 py-4 text-xs text-neutral-600 text-center">
            暂无章节
          </div>
        ) : (
          initialChapters.map((chapter) => {
            const isActive = pathname === `/book/${bookId}/chapter/${chapter.id}`;
            const isEditing = editingId === chapter.id;

            return (
              <div key={chapter.id} className="relative group/item">
                {isEditing ? (
                  // ── Rename mode ──
                  <div className={cn(
                    "flex flex-col gap-1 px-3 py-2 rounded-lg",
                    isActive ? "bg-blue-600/10" : "bg-neutral-800"
                  )}>
                    <div className="flex items-center gap-2">
                      <FileText size={14} className="text-neutral-500 flex-shrink-0" />
                      <input
                        ref={inputRef}
                        className="flex-1 bg-transparent text-sm text-neutral-200 outline-none border-b border-indigo-500 focus:border-indigo-400 leading-relaxed min-w-0"
                        value={editingTitle}
                        onChange={(e) => setEditingTitle(e.target.value)}
                        onBlur={handleSave}
                        onKeyDown={handleKeyDown}
                        autoFocus
                        disabled={saving}
                        placeholder="章节标题..."
                      />
                    </div>
                    <div className="pl-6 text-[10px] text-neutral-600">
                      按 Enter 确认，Esc 取消
                    </div>
                  </div>
                ) : (
                  // ── Normal link mode ──
                  <Link
                    href={`/book/${bookId}/chapter/${chapter.id}`}
                    className={cn(
                      "flex flex-col gap-1 px-3 py-2 rounded-lg text-sm transition-colors",
                      isActive 
                        ? "bg-blue-600/10 text-blue-400 font-medium" 
                        : "text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200"
                    )}
                  >
                    <div className="flex items-center gap-2 truncate pr-6">
                      <FileText size={14} className={isActive ? "text-blue-400 flex-shrink-0" : "text-neutral-500 flex-shrink-0"} />
                      <span className="truncate">{chapter.title}</span>
                    </div>
                    <div className="pl-6 text-[10px] text-neutral-600">
                      {chapter.word_count} 字
                    </div>
                  </Link>
                )}

                {/* Rename button on hover */}
                {!isEditing && (
                  <button
                    className="absolute right-2 top-2.5 p-1 rounded text-neutral-600 hover:text-neutral-300 hover:bg-neutral-700 opacity-0 group-hover/item:opacity-100 transition-all"
                    onClick={(e) => startEdit(e, chapter)}
                    title="重命名"
                  >
                    <Pencil size={11} />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
