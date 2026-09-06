"use client";

import {
  createContext,
  startTransition,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useState,
  type ReactNode,
} from "react";
import { nowISO } from "@/lib/dates";
import { createEmptyDatabase, createSeedDatabase } from "@/lib/seed";
import { loadDatabase, saveDatabase, normalizeDatabase } from "@/lib/storage";
import type {
  AppDatabase,
  CallForSubmission,
  Settings,
  Submission,
  TodoItem,
  Venue,
  Work,
  WorkVersion,
} from "@/lib/types";

type Action =
  | { type: "replace"; db: AppDatabase }
  | { type: "settings"; settings: Partial<Settings> }
  | { type: "upsertWork"; work: Work }
  | { type: "deleteWork"; id: string }
  | { type: "upsertVersion"; version: WorkVersion }
  | { type: "deleteVersion"; id: string }
  | { type: "upsertSubmission"; submission: Submission }
  | { type: "deleteSubmission"; id: string }
  | { type: "upsertVenue"; venue: Venue }
  | { type: "deleteVenue"; id: string }
  | { type: "upsertCall"; call: CallForSubmission }
  | { type: "deleteCall"; id: string }
  | { type: "upsertTodo"; todo: TodoItem }
  | { type: "deleteTodo"; id: string }
  | { type: "clearSamples" };

function touch<T extends { updatedAt: string }>(row: T): T {
  return { ...row, updatedAt: nowISO() };
}

function reducer(state: AppDatabase, action: Action): AppDatabase {
  switch (action.type) {
    case "replace":
      return action.db;
    case "settings":
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };
    case "upsertWork": {
      const work = touch(action.work);
      const exists = state.works.some((w) => w.id === work.id);
      return {
        ...state,
        works: exists
          ? state.works.map((w) => (w.id === work.id ? work : w))
          : [...state.works, work],
      };
    }
    case "deleteWork":
      return {
        ...state,
        works: state.works.filter((w) => w.id !== action.id),
        versions: state.versions.filter((v) => v.workId !== action.id),
        submissions: state.submissions.filter((s) => s.workId !== action.id),
        todos: state.todos.filter(
          (t) => !(t.targetType === "work" && t.targetId === action.id),
        ),
      };
    case "upsertVersion": {
      const version = action.version;
      const exists = state.versions.some((v) => v.id === version.id);
      return {
        ...state,
        versions: exists
          ? state.versions.map((v) => (v.id === version.id ? version : v))
          : [...state.versions, version],
      };
    }
    case "deleteVersion":
      return {
        ...state,
        versions: state.versions.filter((v) => v.id !== action.id),
      };
    case "upsertSubmission": {
      const submission = touch(action.submission);
      const exists = state.submissions.some((s) => s.id === submission.id);
      return {
        ...state,
        submissions: exists
          ? state.submissions.map((s) =>
              s.id === submission.id ? submission : s,
            )
          : [...state.submissions, submission],
      };
    }
    case "deleteSubmission":
      return {
        ...state,
        submissions: state.submissions.filter((s) => s.id !== action.id),
        todos: state.todos.filter(
          (t) => !(t.targetType === "submission" && t.targetId === action.id),
        ),
      };
    case "upsertVenue": {
      const venue = touch(action.venue);
      const exists = state.venues.some((v) => v.id === venue.id);
      const venues = exists
        ? state.venues.map((v) => (v.id === venue.id ? venue : v))
        : [...state.venues, venue];
      const submissions = state.submissions.map((s) =>
        s.venueId === venue.id ? { ...s, venueName: venue.name } : s,
      );
      return { ...state, venues, submissions };
    }
    case "deleteVenue":
      return {
        ...state,
        venues: state.venues.filter((v) => v.id !== action.id),
        todos: state.todos.filter(
          (t) => !(t.targetType === "venue" && t.targetId === action.id),
        ),
      };
    case "upsertCall": {
      const call = touch(action.call);
      const exists = state.calls.some((c) => c.id === call.id);
      return {
        ...state,
        calls: exists
          ? state.calls.map((c) => (c.id === call.id ? call : c))
          : [...state.calls, call],
      };
    }
    case "deleteCall":
      return {
        ...state,
        calls: state.calls.filter((c) => c.id !== action.id),
        todos: state.todos.filter(
          (t) => !(t.targetType === "call" && t.targetId === action.id),
        ),
        submissions: state.submissions.map((s) =>
          s.callId === action.id ? { ...s, callId: null } : s,
        ),
      };
    case "upsertTodo": {
      const todo = touch(action.todo);
      const exists = state.todos.some((t) => t.id === todo.id);
      return {
        ...state,
        todos: exists
          ? state.todos.map((t) => (t.id === todo.id ? todo : t))
          : [...state.todos, todo],
      };
    }
    case "deleteTodo":
      return {
        ...state,
        todos: state.todos.filter((t) => t.id !== action.id),
      };
    case "clearSamples": {
      const sampleWorkIds = new Set(
        state.works.filter((w) => w.isSample).map((w) => w.id),
      );
      const sampleVenueIds = new Set(
        state.venues.filter((v) => v.isSample).map((v) => v.id),
      );
      const sampleSubIds = new Set(
        state.submissions.filter((s) => s.isSample).map((s) => s.id),
      );
      const sampleCallIds = new Set(
        state.calls.filter((c) => c.isSample).map((c) => c.id),
      );
      return {
        ...state,
        works: state.works.filter((w) => !w.isSample),
        venues: state.venues.filter((v) => !v.isSample),
        calls: state.calls.filter((c) => !c.isSample),
        versions: state.versions.filter(
          (v) => !v.isSample && !sampleWorkIds.has(v.workId),
        ),
        submissions: state.submissions.filter(
          (s) =>
            !s.isSample &&
            !sampleWorkIds.has(s.workId) &&
            !sampleVenueIds.has(s.venueId),
        ),
        todos: state.todos.filter((t) => {
          if (t.isSample) return false;
          if (t.targetType === "work" && t.targetId && sampleWorkIds.has(t.targetId))
            return false;
          if (
            t.targetType === "venue" &&
            t.targetId &&
            sampleVenueIds.has(t.targetId)
          )
            return false;
          if (
            t.targetType === "submission" &&
            t.targetId &&
            sampleSubIds.has(t.targetId)
          )
            return false;
          if (
            t.targetType === "call" &&
            t.targetId &&
            sampleCallIds.has(t.targetId)
          )
            return false;
          return true;
        }),
      };
    }
    default:
      return state;
  }
}

interface DataContextValue {
  db: AppDatabase;
  hydrated: boolean;
  replaceAll: (db: AppDatabase) => void;
  updateSettings: (settings: Partial<Settings>) => void;
  upsertWork: (work: Work) => void;
  deleteWork: (id: string) => void;
  upsertVersion: (version: WorkVersion) => void;
  deleteVersion: (id: string) => void;
  upsertSubmission: (submission: Submission) => void;
  deleteSubmission: (id: string) => void;
  upsertVenue: (venue: Venue) => void;
  deleteVenue: (id: string) => void;
  upsertCall: (call: CallForSubmission) => void;
  deleteCall: (id: string) => void;
  upsertTodo: (todo: TodoItem) => void;
  deleteTodo: (id: string) => void;
  clearSamples: () => void;
  restoreSamples: () => void;
  venueHasSubmissions: (id: string) => boolean;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const [db, dispatch] = useReducer(reducer, undefined, createEmptyDatabase);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadDatabase();
    startTransition(() => {
      dispatch({ type: "replace", db: loaded });
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (hydrated) saveDatabase(db);
  }, [db, hydrated]);

  const replaceAll = useCallback((next: AppDatabase) => {
    dispatch({ type: "replace", db: normalizeDatabase(next) });
  }, []);

  const value = useMemo<DataContextValue>(
    () => ({
      db,
      hydrated,
      replaceAll,
      updateSettings: (settings) => dispatch({ type: "settings", settings }),
      upsertWork: (work) => dispatch({ type: "upsertWork", work }),
      deleteWork: (id) => dispatch({ type: "deleteWork", id }),
      upsertVersion: (version) => dispatch({ type: "upsertVersion", version }),
      deleteVersion: (id) => dispatch({ type: "deleteVersion", id }),
      upsertSubmission: (submission) =>
        dispatch({ type: "upsertSubmission", submission }),
      deleteSubmission: (id) => dispatch({ type: "deleteSubmission", id }),
      upsertVenue: (venue) => dispatch({ type: "upsertVenue", venue }),
      deleteVenue: (id) => dispatch({ type: "deleteVenue", id }),
      upsertCall: (call) => dispatch({ type: "upsertCall", call }),
      deleteCall: (id) => dispatch({ type: "deleteCall", id }),
      upsertTodo: (todo) => dispatch({ type: "upsertTodo", todo }),
      deleteTodo: (id) => dispatch({ type: "deleteTodo", id }),
      clearSamples: () => dispatch({ type: "clearSamples" }),
      restoreSamples: () => {
        const seed = createSeedDatabase();
        dispatch({
          type: "replace",
          db: {
            ...db,
            works: [...db.works, ...seed.works],
            versions: [...db.versions, ...seed.versions],
            submissions: [...db.submissions, ...seed.submissions],
            venues: [...db.venues, ...seed.venues],
            calls: [...db.calls, ...seed.calls],
            todos: [...db.todos, ...seed.todos],
          },
        });
      },
      venueHasSubmissions: (id) => db.submissions.some((s) => s.venueId === id),
    }),
    [db, hydrated, replaceAll],
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error("useData 必须在 DataProvider 内使用");
  return ctx;
}
