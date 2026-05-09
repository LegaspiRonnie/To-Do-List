import { TaskItem } from "./TaskItem";
import type { Task } from "@/lib/store";
import { sortTasks } from "@/lib/date";
import { ClipboardList } from "lucide-react";

export function TaskList({
  tasks,
  emptyTitle = "All clear",
  emptyHint = "Tap + to add a task.",
}: {
  tasks: Task[];
  emptyTitle?: string;
  emptyHint?: string;
}) {
  if (tasks.length === 0) {
    return (
      <div className="mt-16 flex flex-col items-center justify-center text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-primary/15 to-primary-glow/15">
          <ClipboardList className="h-10 w-10 text-primary" />
        </div>
        <h3 className="text-lg font-semibold">{emptyTitle}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{emptyHint}</p>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {sortTasks(tasks).map((t) => (
        <li key={t.id}>
          <TaskItem task={t} />
        </li>
      ))}
    </ul>
  );
}
