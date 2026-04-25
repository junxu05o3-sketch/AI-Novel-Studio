'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { updateChapterContent } from '@/actions/chapter-actions';
import { EditorRoot, EditorContent, type JSONContent } from 'novel';
import { useEditorStore } from '@/store/editor-store';
import StarterKit from '@tiptap/starter-kit';
import type { Editor } from '@tiptap/core';

export default function NovelClientEditor({ 
  chapterId, 
  initialContent, 
  initialWordCount 
}: { 
  chapterId: string; 
  initialContent: string; 
  initialWordCount: number; 
}) {
  const [saveStatus, setSaveStatus] = useState<"已保存" | "保存中...">("已保存");
  const [wordCount, setWordCount] = useState(initialWordCount);
  const editorRef = useRef<Editor | null>(null);
  
  const pendingInsertText = useEditorStore((state) => state.pendingInsertText);
  const setPendingInsertText = useEditorStore((state) => state.setPendingInsertText);

  let parsedContent: JSONContent | undefined = undefined;
  if (initialContent) {
    try {
      parsedContent = JSON.parse(initialContent);
    } catch {
      // not json, ignore
    }
  }

  const [timer, setTimer] = useState<NodeJS.Timeout | null>(null);

  // 监听插入信号，通过 ref 直接调用 editor
  useEffect(() => {
    const editor = editorRef.current;
    if (editor && pendingInsertText) {
      const paragraphs = pendingInsertText
        .split('\n\n')
        .filter(p => p.trim())
        .map(p => ({ type: 'paragraph', content: [{ type: 'text', text: p.trim() }] }));

      editor.chain()
        .focus('end')
        .insertContent(paragraphs.length > 0 ? paragraphs : [{ type: 'paragraph', content: [{ type: 'text', text: pendingInsertText }] }])
        .run();

      setPendingInsertText(null);
    }
  }, [pendingInsertText, setPendingInsertText]);

  const onDebouncedUpdate = useCallback((editor: Editor) => {
    setSaveStatus("保存中...");
    // Capture the editor instance for external use
    editorRef.current = editor;

    const json = editor.getJSON();
    const text = editor.getText();
    const count = text.length;
    setWordCount(count);

    if (timer) clearTimeout(timer);
    
    const newTimer = setTimeout(() => {
      updateChapterContent(chapterId, JSON.stringify(json), count).then(() => {
        setSaveStatus("已保存");
      });
    }, 1200);
    setTimer(newTimer);
  }, [chapterId, timer]);

  // Handle unmount save
  useEffect(() => {
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [timer]);

  return (
    <div className="flex flex-col h-full bg-neutral-950 relative w-full">
      {/* Editor Content Area */}
      <div className="flex-1 overflow-y-auto px-8 py-8 w-full max-w-4xl mx-auto prose prose-invert prose-p:text-neutral-300 prose-headings:text-neutral-100 prose-a:text-blue-400">
         <EditorRoot>
            <div className="novel-wrapper h-full min-h-[600px] w-full">
               <EditorContent 
                  initialContent={parsedContent}
                  extensions={[StarterKit]}
                  immediatelyRender={false}
                  onCreate={({ editor }) => {
                    // Capture editor at creation time
                    editorRef.current = editor as unknown as Editor;
                  }}
                  onUpdate={({ editor }) => onDebouncedUpdate(editor as unknown as Editor)}
                  className="w-full h-full min-h-[500px] focus:outline-none"
               />
            </div>
         </EditorRoot>
      </div>

      {/* Editor Footer / Word Count */}
      <div className="h-10 border-t border-neutral-800 bg-neutral-900 flex items-center justify-between px-6 text-xs text-neutral-500 flex-shrink-0">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {saveStatus === "保存中..." && (
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
            )}
            <span className={`relative inline-flex rounded-full h-2 w-2 ${saveStatus === "已保存" ? "bg-green-500" : "bg-blue-500"}`}></span>
          </span>
          {saveStatus}
        </div>
        <div className="font-medium tracking-wide">{(wordCount || 0).toLocaleString()} <span className="opacity-70">字</span></div>
      </div>
    </div>
  );
}
