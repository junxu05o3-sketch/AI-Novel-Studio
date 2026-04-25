import { getBookById } from '@/actions/book-actions';
import { getChaptersByBookId } from '@/actions/chapter-actions';
import { notFound } from 'next/navigation';
import ChapterSidebar from '@/components/chapter-sidebar';
import Link from 'next/link';
import { ChevronLeft } from 'lucide-react';
import AgentConsole from '@/components/agent-console';

export default async function BookWorkspaceLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: { bookId: string };
}) {
  const { bookId } = await params;
  const book = await getBookById(bookId);

  if (!book) {
    notFound();
  }

  const chapters = await getChaptersByBookId(bookId);

  return (
    <div className="flex h-screen w-full bg-neutral-950 text-neutral-200 overflow-hidden font-sans">
      {/* Left Sidebar: Chapter List */}
      <aside className="w-64 border-r border-neutral-800 bg-neutral-900 flex flex-col flex-shrink-0">
        <div className="p-4 border-b border-neutral-800 flex items-center gap-3">
          <Link href="/" className="text-neutral-500 hover:text-neutral-200 transition-colors">
            <ChevronLeft size={20} />
          </Link>
          <h2 className="font-semibold text-neutral-100 truncate">{book.title}</h2>
        </div>
        <div className="flex-1 overflow-y-auto">
          <ChapterSidebar bookId={bookId} initialChapters={chapters} />
        </div>
      </aside>

      {/* Main Center Area: Editor */}
      <main className="flex-1 flex flex-col min-w-0 bg-neutral-950">
        {children}
      </main>

      {/* Right Sidebar: Agent Prompt Console */}
      <aside className="w-96 border-l border-neutral-800 bg-neutral-900 flex flex-col flex-shrink-0 relative z-10">
        <AgentConsole />
      </aside>
    </div>
  );
}
