import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { filterTasks } from "@/lib/date";
import { TaskList } from "@/components/TaskList";
import { AppHeader } from "@/components/AppHeader";
import { Progress } from "@/components/ui/progress";
import { format } from "date-fns";

export const Route = createFileRoute("/")({
  component: TodayPage,
});

function TodayPage() {
  const tasks = useStore((s) => s.tasks);
  const [q, setQ] = useState("");

  const today = useMemo(() => filterTasks(tasks, "today"), [tasks]);
  const overdue = useMemo(() => filterTasks(tasks, "overdue"), [tasks]);
  const filtered = useMemo(() => {
    const list = [...overdue, ...today];
    if (!q.trim()) return list;
    const needle = q.toLowerCase();
    return list.filter(
      (t) =>
        t.title.toLowerCase().includes(needle) ||
        (t.notes ?? "").toLowerCase().includes(needle),
    );
  }, [today, overdue, q]);

  const done = today.filter((t) => t.completed).length;
  const total = today.length + done;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);

  return (
    <div>
      <AppHeader
        title="Today"
        subtitle={format(new Date(), "EEEE, MMMM d")}
        search={q}
        onSearch={setQ}
      />

      <section className="mt-3 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-soft)]">
        <div className="flex items-baseline justify-between">
          <p className="text-sm text-muted-foreground">Daily progress</p>
          <p className="text-sm font-semibold">{pct}%</p>
        </div>
        <Progress value={pct} className="mt-2 h-2" />
        <p className="mt-2 text-xs text-muted-foreground">
          {done} of {total || 0} tasks completed
        </p>
      </section>

      {overdue.length > 0 && (
        <h2 className="mt-6 mb-2 text-sm font-semibold text-destructive">
          Overdue · {overdue.length}
        </h2>
      )}
      <div className="mt-4">
        <TaskList
          tasks={filtered}
          emptyTitle="Nothing for today"
          emptyHint="Enjoy the calm — or plan ahead with +."
        />
      </div>
    </div>
  );
}
