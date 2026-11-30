import { INITIAL_APP_STATE } from '../data/curriculum';
import type { AppState } from '../types/purrpenny';

const STORAGE_KEY = 'purrpenny_app_state_v2';

/**
 * Repository interface designed so localStorage can be swapped cleanly
 * for Supabase Auth + Postgres tables in a future iteration without
 * changing UI components.
 */
export interface PurrpennyRepository {
  loadState(): Promise<AppState>;
  saveState(state: AppState): Promise<void>;
  resetState(): Promise<AppState>;
}

class LocalStorageRepository implements PurrpennyRepository {
  async loadState(): Promise<AppState> {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return structuredClone(INITIAL_APP_STATE);
      }
      const parsed = JSON.parse(raw) as Partial<AppState>;
      return {
        profile: { ...INITIAL_APP_STATE.profile, ...(parsed.profile ?? {}) },
        gamification: {
          ...INITIAL_APP_STATE.gamification,
          ...(parsed.gamification ?? {}),
        },
        transactions: Array.isArray(parsed.transactions)
          ? parsed.transactions
          : INITIAL_APP_STATE.transactions,
        savingsGoals: Array.isArray(parsed.savingsGoals)
          ? parsed.savingsGoals
          : INITIAL_APP_STATE.savingsGoals,
        pennyMessages:
          Array.isArray(parsed.pennyMessages) && parsed.pennyMessages.length > 0
            ? parsed.pennyMessages
            : INITIAL_APP_STATE.pennyMessages,
      };
    } catch {
      return structuredClone(INITIAL_APP_STATE);
    }
  }

  async saveState(state: AppState): Promise<void> {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }

  async resetState(): Promise<AppState> {
    const fresh = structuredClone(INITIAL_APP_STATE);
    await this.saveState(fresh);
    return fresh;
  }
}

export const purrpennyRepo: PurrpennyRepository = new LocalStorageRepository();
