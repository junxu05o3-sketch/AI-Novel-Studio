import { PenLine } from 'lucide-react';

export default function BookDefaultPage() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-neutral-950 text-neutral-500 flex-col space-y-4">
       <PenLine size={48} className="opacity-20" />
       <p>在左侧边栏选择章节，或新建一个章节开始创作</p>
    </div>
  );
}
