import { APP_NAME, SCHEMA_VERSION, STORAGE_KEY, type AppDatabase } from "@/lib/types";
import { createEmptyDatabase, createSeedDatabase } from "@/lib/seed";

export interface BackupFile {
  app: string;
  schemaVersion: number;
  exportedAt: string;
  data: AppDatabase;
}

export function loadDatabase(): AppDatabase {
  if (typeof window === "undefined") return createEmptyDatabase();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedDatabase();
      saveDatabase(seed);
      return seed;
    }
    const parsed = JSON.parse(raw) as AppDatabase;
    return normalizeDatabase(parsed);
  } catch {
    const seed = createSeedDatabase();
    saveDatabase(seed);
    return seed;
  }
}

export function saveDatabase(db: AppDatabase): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

export function normalizeDatabase(input: Partial<AppDatabase> | BackupFile): AppDatabase {
  const data = isBackupFile(input) ? input.data : input;
  const empty = createEmptyDatabase();
  return {
    schemaVersion: SCHEMA_VERSION,
    app: APP_NAME,
    settings: { ...empty.settings, ...data.settings },
    works: data.works ?? [],
    versions: data.versions ?? [],
    submissions: data.submissions ?? [],
    venues: data.venues ?? [],
    calls: data.calls ?? [],
    todos: data.todos ?? [],
  };
}

export function isBackupFile(value: unknown): value is BackupFile {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return typeof v.data === "object" && v.data !== null && "works" in (v.data as object);
}

export function looksLikeDatabase(value: unknown): value is AppDatabase {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return Array.isArray(v.works) && Array.isArray(v.submissions) && Array.isArray(v.venues);
}

export function buildBackup(db: AppDatabase): BackupFile {
  return {
    app: APP_NAME,
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: db,
  };
}
