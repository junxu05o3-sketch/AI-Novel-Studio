import { create } from 'zustand';

interface EditorStore {
  pendingInsertText: string | null;
  setPendingInsertText: (text: string | null) => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  pendingInsertText: null,
  setPendingInsertText: (text) => set({ pendingInsertText: text }),
}));
