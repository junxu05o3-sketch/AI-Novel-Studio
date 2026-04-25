import { getBooks } from '@/actions/book-actions';
import Link from 'next/link';
import { Book as BookIcon, Plus, Settings } from 'lucide-react';
import CreateBookButton from '@/components/create-book-button';
import { format } from 'date-fns';

export default async function DashboardPage() {
  const books = await getBooks();

  return (
    <div className="flex h-screen w-full bg-neutral-900 text-neutral-100 font-sans">
      {/* Global Sidebar for Dashboard */}
      <aside className="w-64 border-r border-neutral-800 bg-neutral-950 flex flex-col">
        <div className="p-6">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-400">
            AI-Novel-Studio
          </h1>
          <p className="text-xs text-neutral-500 mt-1">Agent Workflow Engine</p>
        </div>
        <nav className="flex-1 px-4 space-y-2">
          <Link href="/" className="flex items-center gap-3 px-3 py-2 bg-neutral-800 rounded-md text-neutral-200 transition-colors">
            <BookIcon size={18} />
            <span className="text-sm font-medium">我的作品</span>
          </Link>
          <button className="flex items-center gap-3 px-3 py-2 w-full text-left text-neutral-400 hover:bg-neutral-800 hover:text-neutral-200 rounded-md transition-colors">
            <Settings size={18} />
            <span className="text-sm font-medium">全局设置</span>
          </button>
        </nav>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-neutral-800 flex items-center justify-between px-8 bg-neutral-900/50 backdrop-blur">
          <h2 className="text-lg font-medium">工作台</h2>
          <CreateBookButton />
        </header>

        <div className="flex-1 overflow-y-auto p-8">
          {books.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-neutral-500 space-y-4">
              <BookIcon size={48} className="opacity-20" />
              <p>暂无作品，点击右上角新建</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              {books.map((book) => (
                <Link
                  key={book.id}
                  href={`/book/${book.id}`}
                  className="group relative flex flex-col h-72 rounded-xl bg-neutral-800 border border-neutral-700 overflow-hidden hover:border-blue-500 transition-all duration-300 hover:shadow-[0_0_15px_rgba(59,130,246,0.15)] hover:-translate-y-1"
                >
                  <div className="flex-1 bg-gradient-to-br from-neutral-700 to-neutral-800 p-4 flex flex-col">
                    {/* Placeholder for Cover */}
                    <div className="flex-1 bg-neutral-900/50 rounded-lg border border-neutral-700/50 mb-3 flex items-center justify-center">
                       <span className="text-neutral-600 font-serif text-3xl opacity-50 select-none">
                         {book.title.charAt(0).toUpperCase()}
                       </span>
                    </div>
                  </div>
                  <div className="p-4 border-t border-neutral-700/50 bg-neutral-800/80">
                    <h3 className="font-semibold text-neutral-200 truncate group-hover:text-blue-400 transition-colors">
                      {book.title}
                    </h3>
                    <p className="text-xs text-neutral-500 mt-1 flex justify-between">
                      {format(new Date(book.updated_at), 'yyyy/MM/dd')}
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-neutral-700 uppercase">
                        {book.status}
                      </span>
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
