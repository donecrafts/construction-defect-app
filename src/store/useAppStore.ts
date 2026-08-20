import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createSeedState } from "../data/seed";
import { canTransition, nextSnagNumber } from "../lib/defects";
import type {
  Activity,
  Defect,
  DefectDraft,
  DefectStatus,
  Person,
  Project,
} from "../types";

export interface AppState {
  people: Person[];
  projects: Project[];
  defects: Defect[];
  currentUserId: string | null;
  activeProjectId: string;
  signIn: (personId: string) => void;
  signOut: () => void;
  setActiveProject: (projectId: string) => void;
  createDefect: (draft: DefectDraft) => Defect;
  updateStatus: (defectId: string, status: DefectStatus) => void;
  assignDefect: (defectId: string, assigneeId: string | null) => void;
  addComment: (defectId: string, message: string) => void;
  addPhoto: (defectId: string, url: string, caption?: string) => void;
  setPin: (defectId: string, x: number, y: number) => void;
  resetDemo: () => void;
}

function nowIso(): string {
  return new Date().toISOString();
}

function id(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
}

function activity(
  actorId: string,
  kind: Activity["kind"],
  message: string,
  extra: Partial<Activity> = {},
): Activity {
  return {
    id: id("a"),
    at: nowIso(),
    actorId,
    kind,
    message,
    ...extra,
  };
}

const seed = createSeedState();

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...seed,
      signIn: (personId) => set({ currentUserId: personId }),
      signOut: () => set({ currentUserId: null }),
      setActiveProject: (projectId) => set({ activeProjectId: projectId }),
      createDefect: (draft) => {
        const { defects, currentUserId, people } = get();
        const actorId = currentUserId ?? people[0].id;
        const snagNumber = nextSnagNumber(defects, draft.projectId);
        const createdAt = nowIso();
        const photos = draft.photoUrl
          ? [
              {
                id: id("ph"),
                url: draft.photoUrl,
                takenAt: createdAt,
              },
            ]
          : [];
        const defect: Defect = {
          id: id("d"),
          snagNumber,
          projectId: draft.projectId,
          title: draft.title.trim(),
          description: draft.description.trim(),
          trade: draft.trade,
          severity: draft.severity,
          status: draft.assigneeId ? "assigned" : "open",
          floorId: draft.floorId,
          unit: draft.unit,
          locationNote: draft.locationNote.trim(),
          pin: draft.pin,
          assigneeId: draft.assigneeId,
          reporterId: actorId,
          dueDate: draft.dueDate,
          createdAt,
          updatedAt: createdAt,
          photos,
          activity: [
            activity(actorId, "created", "Defect logged from site."),
            ...(draft.assigneeId
              ? [
                  activity(actorId, "assignment", "Assigned on create.", {
                    to: draft.assigneeId,
                  }),
                ]
              : []),
          ],
        };
        set({ defects: [defect, ...defects] });
        return defect;
      },
      updateStatus: (defectId, status) => {
        const { defects, currentUserId, people } = get();
        const actorId = currentUserId ?? people[0].id;
        set({
          defects: defects.map((defect) => {
            if (defect.id !== defectId) return defect;
            if (!canTransition(defect.status, status)) return defect;
            return {
              ...defect,
              status,
              updatedAt: nowIso(),
              activity: [
                activity(actorId, "status", `Status changed to ${status}.`, {
                  from: defect.status,
                  to: status,
                }),
                ...defect.activity,
              ],
            };
          }),
        });
      },
      assignDefect: (defectId, assigneeId) => {
        const { defects, currentUserId, people } = get();
        const actorId = currentUserId ?? people[0].id;
        set({
          defects: defects.map((defect) => {
            if (defect.id !== defectId) return defect;
            const nextStatus =
              assigneeId && defect.status === "open" ? "assigned" : defect.status;
            return {
              ...defect,
              assigneeId,
              status: nextStatus,
              updatedAt: nowIso(),
              activity: [
                activity(
                  actorId,
                  "assignment",
                  assigneeId ? "Assignment updated." : "Cleared assignee.",
                  { to: assigneeId ?? undefined },
                ),
                ...defect.activity,
              ],
            };
          }),
        });
      },
      addComment: (defectId, message) => {
        const trimmed = message.trim();
        if (!trimmed) return;
        const { defects, currentUserId, people } = get();
        const actorId = currentUserId ?? people[0].id;
        set({
          defects: defects.map((defect) =>
            defect.id === defectId
              ? {
                  ...defect,
                  updatedAt: nowIso(),
                  activity: [
                    activity(actorId, "comment", trimmed),
                    ...defect.activity,
                  ],
                }
              : defect,
          ),
        });
      },
      addPhoto: (defectId, url, caption) => {
        const { defects, currentUserId, people } = get();
        const actorId = currentUserId ?? people[0].id;
        const takenAt = nowIso();
        set({
          defects: defects.map((defect) =>
            defect.id === defectId
              ? {
                  ...defect,
                  updatedAt: takenAt,
                  photos: [
                    ...defect.photos,
                    { id: id("ph"), url, caption, takenAt },
                  ],
                  activity: [
                    activity(actorId, "photo", caption || "Photo added to the record."),
                    ...defect.activity,
                  ],
                }
              : defect,
          ),
        });
      },
      setPin: (defectId, x, y) => {
        set({
          defects: get().defects.map((defect) =>
            defect.id === defectId
              ? { ...defect, pin: { x, y }, updatedAt: nowIso() }
              : defect,
          ),
        });
      },
      resetDemo: () => set(createSeedState()),
    }),
    {
      name: "siteledger-demo",
      version: 1,
      storage: createJSONStorage(() => {
        // Prefer browser storage in tests/web. React Native has `window` but no
        // real localStorage — using it can hang Expo Go at startup.
        if (typeof document !== "undefined") return localStorage;
        return require("@react-native-async-storage/async-storage").default;
      }),
    },
  ),
);

export function useCurrentUser(): Person | null {
  return useAppStore((s) => s.people.find((p) => p.id === s.currentUserId) ?? null);
}

export function useActiveProject(): Project | undefined {
  return useAppStore((s) => s.projects.find((p) => p.id === s.activeProjectId));
}
