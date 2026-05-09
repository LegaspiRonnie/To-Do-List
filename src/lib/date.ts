import {
  format,
  isToday,
  isTomorrow,
  isPast,
  isThisWeek,
  parseISO,
  startOfDay,
} from "date-fns";
import type { Task } from "./store";

export const todayISO = () => format(new Date(), "yyyy-MM-dd");

export const formatDateLabel = (dateStr: string, time?: string) => {
  if (!dateStr) return "No date";
  const d = parseISO(dateStr);
  let base = format(d, "EEE, MMM d");
  if (isToday(d)) base = "Today";
  else if (isTomorrow(d)) base = "Tomorrow";
  return time ? `${base} · ${time}` : base;
};

export type Filter =
  | "today"
  | "tomorrow"
  | "upcoming"
  | "week"
  | "completed"
  | "overdue"
  | "all";

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  const today = startOfDay(new Date());
  return tasks.filter((t) => {
    if (filter === "completed") return t.completed;
    if (t.completed) return false;
    if (!t.date) return filter === "all" || filter === "upcoming";
    const d = parseISO(t.date);
    switch (filter) {
      case "today":
        return isToday(d);
      case "tomorrow":
        return isTomorrow(d);
      case "week":
        return isThisWeek(d, { weekStartsOn: 1 });
      case "upcoming":
        return d >= today;
      case "overdue":
        return isPast(d) && !isToday(d);
      case "all":
      default:
        return true;
    }
  });
}

export function sortTasks(tasks: Task[]): Task[] {
  const priorityRank = { high: 0, medium: 1, low: 2 } as const;
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    const ad = a.date || "9999-12-31";
    const bd = b.date || "9999-12-31";
    if (ad !== bd) return ad < bd ? -1 : 1;
    if (a.time && b.time && a.time !== b.time) return a.time < b.time ? -1 : 1;
    return priorityRank[a.priority] - priorityRank[b.priority];
  });
}
