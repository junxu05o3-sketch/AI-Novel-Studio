'use client';

import { useChat } from 'ai/react';
import { SendHorizonal, Sparkles, CopyPlus, Loader2 } from 'lucide-react';
import { useEditorStore } from '@/store/editor-store';
import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

export default function AgentConsole() {
  const { messages, input, handleInputChange, handleSubmit, isLoading, error } = useChat({
    onError: (err) => console.error('useChat error:', err),
  });
  const setPendingInsertText = useEditorStore((state) => state.setPendingInsertText);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [localInput, setLocalInput] = useState('');

  // Keep localInput in sync with useChat's managed input
  useEffect(() => {
    setLocalInput(input);
  }, [input]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  const handleInsert = (text: string) => {
    setPendingInsertText(text + '\n\n');
  };

  return (
    <div className="flex flex-col h-full w-full bg-neutral-900 overflow-hidden font-sans">
      <div className="h-14 border-b border-neutral-800 flex items-center px-4 gap-2 flex-shrink-0">
        <Sparkles size={16} className="text-indigo-400" />
        <h3 className="font-medium text-sm text-indigo-400">Agent 控制台</h3>
        {isLoading && <Loader2 size={14} className="animate-spin text-indigo-400 ml-auto" />}
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-neutral-500 space-y-4 min-h-[200px]">
            <Sparkles size={32} className="opacity-20" />
            <p className="text-sm">
              输入任何指令启动创作引流<br />
              例如："按照大纲写一段主角去集市买剑的剧情"
            </p>
          </div>
        ) : (
          messages.map((m) => (
            <div key={m.id} className="group">
              <div
                className={`text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-neutral-800 text-neutral-200 px-4 py-3 rounded-2xl rounded-tr-sm ml-6 border border-neutral-700/50'
                    : 'text-neutral-300 prose prose-sm prose-invert prose-p:leading-relaxed prose-p:my-1 prose-pre:bg-neutral-950 prose-pre:border prose-pre:border-neutral-800 max-w-none'
                }`}
              >
                {m.role === 'user' ? (
                  m.content
                ) : (
                  <ReactMarkdown>{m.content}</ReactMarkdown>
                )}
              </div>

              {m.role === 'assistant' && !isLoading && (
                <div className="flex justify-end mt-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => handleInsert(m.content)}
                    className="flex items-center gap-1.5 px-2 py-1 text-[10px] text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 rounded border border-blue-500/20 transition-colors"
                    title="插入到左侧编辑器光标处"
                  >
                    <CopyPlus size={12} />
                    <span>一键插入正文</span>
                  </button>
                </div>
              )}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-neutral-900 border-t border-neutral-800 flex-shrink-0 flex flex-col gap-2">
        {error && (
          <div className="px-3 py-2 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg break-words">
            请求发生错误: {error.message}
          </div>
        )}
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            className="w-full bg-neutral-950 border border-neutral-800 rounded-full px-4 pr-12 py-3 text-sm text-neutral-200 outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/50 transition-all placeholder:text-neutral-600 disabled:opacity-50"
            value={input}
            placeholder="发送生成指令..."
            onChange={handleInputChange}
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className={`absolute right-2 p-1.5 rounded-full text-white transition-colors disabled:opacity-40 ${
              !input.trim() || isLoading
                ? 'bg-neutral-800 text-neutral-500'
                : 'bg-indigo-600 hover:bg-indigo-500'
            }`}
          >
            {isLoading ? <Loader2 size={16} className="animate-spin" /> : <SendHorizonal size={16} />}
          </button>
        </form>
      </div>
    </div>
  );
}
