import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ConstructCard } from '../core';

interface LanguageState {
  languageName: string;
  constructs: ConstructCard[];
  completedLevels: string[];
  setLanguageName: (name: string) => void;
  addInstruction: (name: string) => ConstructCard;
  recordUse: (signature: string, count?: number) => void;
  completeLevel: (levelId: string) => void;
  resetLanguage: () => void;
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `construct-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const useLanguageStore = create<LanguageState>()(
  persist(
    (set, get) => ({
      languageName: 'My Lvora',
      constructs: [],
      completedLevels: [],

      setLanguageName: (name) => set({ languageName: name }),

      addInstruction: (name) => {
        const normalized = name.trim().toUpperCase() || 'MOVE';
        const existing = get().constructs.find(
          (construct) => construct.name === normalized && construct.kind === 'instruction',
        );
        if (existing) return existing;

        const card: ConstructCard = {
          id: makeId(),
          name: normalized,
          kind: 'instruction',
          signature: 'MOVE',
          cost: 1,
          uses: 1,
          description: '第一条进入你语言的机器指令。它让机器人向前移动一格。',
          createdAt: Date.now(),
        };

        set((state) => ({ constructs: [...state.constructs, card] }));
        return card;
      },

      recordUse: (signature, count = 1) =>
        set((state) => ({
          constructs: state.constructs.map((construct) =>
            construct.signature === signature
              ? { ...construct, uses: construct.uses + count }
              : construct,
          ),
        })),

      completeLevel: (levelId) =>
        set((state) =>
          state.completedLevels.includes(levelId)
            ? state
            : { completedLevels: [...state.completedLevels, levelId] },
        ),

      resetLanguage: () =>
        set({
          languageName: 'My Lvora',
          constructs: [],
          completedLevels: [],
        }),
    }),
    {
      name: 'lvora-language-v1',
      version: 2,
      migrate: (persistedState, version) => {
        const state = persistedState as Partial<LanguageState> & {
          constructs?: ConstructCard[];
        };

        if (version < 2 && state.constructs) {
          state.constructs = state.constructs.map((construct) => ({
            ...construct,
            uses: Math.max(construct.uses ?? 0, 1),
          }));
        }

        return state as LanguageState;
      },
      partialize: (state) => ({
        languageName: state.languageName,
        constructs: state.constructs,
        completedLevels: state.completedLevels,
      }),
    },
  ),
);
