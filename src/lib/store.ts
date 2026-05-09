import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export type Priority = "low" | "medium" | "high";
export type Repeat = "none" | "daily" | "weekly" | "monthly";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  /** ISO date (yyyy-MM-dd). Empty string means no date (inbox). */
  date: string;
  /** HH:mm 24h. Empty string means all day. */
  time: string;
  priority: Priority;
  category: string;
  color: string;
  repeat: Repeat;
  reminder: boolean;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
}

export interface NewTaskInput {
  title: string;
  notes?: string;
  date?: string;
  time?: string;
  priority?: Priority;
  category?: string;
  color?: string;
  repeat?: Repeat;
  reminder?: boolean;
}

type Theme = "light" | "dark" | "system";

interface State {
  tasks: Task[];
  categories: string[];
  theme: Theme;
  addTask: (t: NewTaskInput) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleComplete: (id: string) => void;
  addCategory: (name: string) => void;
  setTheme: (t: Theme) => void;
  importTasks: (tasks: Task[]) => void;
  clearCompleted: () => void;
}

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);

const DEFAULT_COLORS = ["#60a5fa", "#34d399", "#f59e0b", "#f43f5e", "#a78bfa", "#06b6d4"];

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      tasks: [],
      categories: ["Personal", "Work", "Shopping", "Health"],
      theme: "system",

      addTask: (input) => {
        const task: Task = {
          id: uid(),
          title: input.title.trim(),
          notes: input.notes?.trim() || "",
          date: input.date ?? "",
          time: input.time ?? "",
          priority: input.priority ?? "medium",
          category: input.category ?? "Personal",
          color: input.color ?? DEFAULT_COLORS[0],
          repeat: input.repeat ?? "none",
          reminder: input.reminder ?? false,
          completed: false,
          createdAt: new Date().toISOString(),
        };
        set({ tasks: [task, ...get().tasks] });
        return task;
      },

      updateTask: (id, patch) =>
        set({
          tasks: get().tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        }),

      deleteTask: (id) => set({ tasks: get().tasks.filter((t) => t.id !== id) }),

      toggleComplete: (id) => {
        const tasks = get().tasks.map((t) => {
          if (t.id !== id) return t;
          const completed = !t.completed;
          return {
            ...t,
            completed,
            completedAt: completed ? new Date().toISOString() : undefined,
          };
        });
        set({ tasks });

        // Roll repeating tasks forward when completed
        const finished = tasks.find((t) => t.id === id);
        if (finished?.completed && finished.repeat !== "none" && finished.date) {
          const next = rollDate(finished.date, finished.repeat);
          get().addTask({
            title: finished.title,
            notes: finished.notes,
            date: next,
            time: finished.time,
            priority: finished.priority,
            category: finished.category,
            color: finished.color,
            repeat: finished.repeat,
            reminder: finished.reminder,
          });
        }
      },

      addCategory: (name) => {
        const trimmed = name.trim();
        if (!trimmed) return;
        const set_ = new Set(get().categories);
        set_.add(trimmed);
        set({ categories: Array.from(set_) });
      },

      setTheme: (theme) => set({ theme }),

      importTasks: (tasks) => set({ tasks }),

      clearCompleted: () => set({ tasks: get().tasks.filter((t) => !t.completed) }),
    }),
    {
      name: "tasker-store-v1",
      storage: createJSONStorage(() =>
        typeof window !== "undefined" ? window.localStorage : (undefined as never),
      ),
    },
  ),
);

function rollDate(dateStr: string, repeat: Repeat): string {
  const d = new Date(dateStr + "T00:00:00");
  if (repeat === "daily") d.setDate(d.getDate() + 1);
  if (repeat === "weekly") d.setDate(d.getDate() + 7);
  if (repeat === "monthly") d.setMonth(d.getMonth() + 1);
  return d.toISOString().slice(0, 10);
}
