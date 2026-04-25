import { getChapterById } from '@/actions/chapter-actions';
import NovelClientEditor from '@/components/novel-editor';
import { notFound } from 'next/navigation';

export default async function ChapterPage({
  params,
}: {
  params: { bookId: string; chapterId: string };
}) {
  const { chapterId } = await params;
  const chapter = await getChapterById(chapterId);

  if (!chapter) {
    notFound();
  }

  return (
    <div className="flex flex-col h-full w-full bg-neutral-950">
      <div className="h-14 border-b border-neutral-800 flex items-center px-6">
        <h2 className="text-lg font-medium text-neutral-200">{chapter.title}</h2>
      </div>
      <div className="flex-1 overflow-hidden">
         <NovelClientEditor 
           chapterId={chapter.id} 
           initialContent={chapter.content || ''} 
           initialWordCount={chapter.word_count || 0} 
         />
      </div>
    </div>
  );
}
