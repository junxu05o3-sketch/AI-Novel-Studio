'use server';

import prisma from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getBooks() {
  return await prisma.book.findMany({
    orderBy: { created_at: 'desc' },
  });
}

export async function getBookById(id: string) {
  return await prisma.book.findUnique({
    where: { id },
  });
}

export async function createBook(data: { title: string; synopsis?: string }) {
  const newBook = await prisma.book.create({
    data: {
      title: data.title,
      synopsis: data.synopsis,
    },
  });
  revalidatePath('/');
  revalidatePath('/dashboard');
  return newBook;
}

export async function deleteBook(id: string) {
  await prisma.book.delete({
    where: { id },
  });
  revalidatePath('/');
  revalidatePath('/dashboard');
}
