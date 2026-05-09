import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Trash2, Bell, Repeat as RepeatIcon, Pencil } from "lucide-react";
import { useStore, type Task } from "@/lib/store";
import { formatDateLabel } from "@/lib/date";
import { TaskDialog } from "./TaskDialog";
import { cn } from "@/lib/utils";

const priorityColor: Record<Task["priority"], string> = {
  low: "bg-priority-low",
  medium: "bg-priority-medium",
  high: "bg-priority-high",
};

export function TaskItem({ task }: { task: Task }) {
  const toggle = useStore((s) => s.toggleComplete);
  const del = useStore((s) => s.deleteTask);
  const [editing, setEditing] = useState(false);

  return (
    <>
      <div
        className={cn(
          "group relative flex items-start gap-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)] transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-elevated)]",
          task.completed && "opacity-60",
        )}
      >
        <span
          className={cn("mt-1 h-10 w-1 shrink-0 rounded-full", priorityColor[task.priority])}
          aria-hidden
        />
        <Checkbox
          checked={task.completed}
          onCheckedChange={() => toggle(task.id)}
          className="mt-1 h-5 w-5 rounded-full"
        />
        <button
          onClick={() => setEditing(true)}
          className="flex-1 text-left"
        >
          <div
            className={cn(
              "font-medium leading-tight",
              task.completed && "line-through text-muted-foreground",
            )}
          >
            {task.title}
          </div>
          {task.notes && (
            <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{task.notes}</p>
          )}
          <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
            <span className="rounded-full bg-secondary px-2 py-0.5 font-medium text-secondary-foreground">
              {task.category}
            </span>
            <span>{formatDateLabel(task.date, task.time)}</span>
            {task.reminder && <Bell className="h-3 w-3 text-primary" />}
            {task.repeat !== "none" && <RepeatIcon className="h-3 w-3 text-primary" />}
          </div>
        </button>
        <div className="flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
          <button
            aria-label="Edit"
            onClick={() => setEditing(true)}
            className="rounded-md p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            aria-label="Delete"
            onClick={() => del(task.id)}
            className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>
      <TaskDialog task={task} open={editing} onOpenChange={setEditing} />
    </>
  );
}
