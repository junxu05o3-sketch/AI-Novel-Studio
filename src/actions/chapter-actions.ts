'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getChaptersByBookId(bookId: string) {
  return await prisma.chapter.findMany({
    where: { book_id: bookId },
    orderBy: { order_index: 'asc' },
  });
}

export async function getChapterById(id: string) {
  return await prisma.chapter.findUnique({
    where: { id },
  });
}

export async function createChapter(bookId: string, title: string) {
  // Get the max order_index to append the new chapter at the end
  const lastChapter = await prisma.chapter.findFirst({
    where: { book_id: bookId },
    orderBy: { order_index: 'desc' },
  });
  
  const orderIndex = lastChapter ? lastChapter.order_index + 1 : 0;

  const newChapter = await prisma.chapter.create({
    data: {
      book_id: bookId,
      title,
      content: '', // Initial empty content
      order_index: orderIndex,
    },
  });
  
  revalidatePath(`/book/${bookId}`);
  return newChapter;
}

export async function updateChapterContent(chapterId: string, content: string, wordCount: number) {
  const updatedChapter = await prisma.chapter.update({
    where: { id: chapterId },
    data: {
      content,
      word_count: wordCount,
    },
  });
  
  // Notice we only revalidate the specific path, but sometimes realtime updates don't even need hard revalidate for the editor itself
  // revalidatePath(`/book/${updatedChapter.book_id}/chapter/${chapterId}`);
  return updatedChapter;
}

export async function deleteChapter(chapterId: string, bookId: string) {
  await prisma.chapter.delete({
    where: { id: chapterId },
  });
  revalidatePath(`/book/${bookId}`);
}

export async function renameChapter(chapterId: string, bookId: string, title: string) {
  if (!title.trim()) return;
  await prisma.chapter.update({
    where: { id: chapterId },
    data: { title: title.trim() },
  });
  revalidatePath(`/book/${bookId}`);
}
