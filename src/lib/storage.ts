import { AuthSession, CmsDatabase } from '@/types/cms';
import { createInitialSeedData, SEED_VERSION } from '@/data/seedData';

const DB_STORAGE_KEY = 'ptut_cms_102_db_v1';
const SESSION_STORAGE_KEY = 'ptut_cms_102_session_v1';

export function loadPersistedDatabase(): CmsDatabase {
  if (typeof window === 'undefined') {
    return createInitialSeedData();
  }
  try {
    const raw = window.localStorage.getItem(DB_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as CmsDatabase;
    if (!parsed || parsed.version !== SEED_VERSION || !Array.isArray(parsed.students)) {
      const seed = createInitialSeedData();
      window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    return parsed;
  } catch {
    return createInitialSeedData();
  }
}

export function savePersistedDatabase(db: CmsDatabase): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function resetPersistedDatabase(): CmsDatabase {
  const seed = createInitialSeedData();
  savePersistedDatabase(seed);
  return seed;
}

export function loadPersistedSession(): AuthSession | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthSession;
  } catch {
    return null;
  }
}

export function savePersistedSession(session: AuthSession | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (session) {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    } else {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors gracefully
  }
}
