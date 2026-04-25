'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getLoresByBookId(bookId: string) {
  return await prisma.lore.findMany({
    where: { book_id: bookId },
    orderBy: { created_at: 'asc' },
  });
}

export async function createLore(
  bookId: string,
  category: string,
  name: string,
  description: string
) {
  const lore = await prisma.lore.create({
    data: { book_id: bookId, category, name, description },
  });
  revalidatePath(`/book/${bookId}`);
  return lore;
}

export async function deleteLore(loreId: string, bookId: string) {
  await prisma.lore.delete({ where: { id: loreId } });
  revalidatePath(`/book/${bookId}`);
}
