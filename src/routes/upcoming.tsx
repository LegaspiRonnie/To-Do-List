import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { filterTasks, sortTasks, formatDateLabel } from "@/lib/date";
import { TaskItem } from "@/components/TaskItem";
import { AppHeader } from "@/components/AppHeader";

export const Route = createFileRoute("/upcoming")({
  component: UpcomingPage,
});

function UpcomingPage() {
  const tasks = useStore((s) => s.tasks);
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    const upcoming = filterTasks(tasks, "upcoming");
    const filtered = q.trim()
      ? upcoming.filter((t) => t.title.toLowerCase().includes(q.toLowerCase()))
      : upcoming;
    return sortTasks(filtered);
  }, [tasks, q]);

  const grouped = useMemo(() => {
    const map = new Map<string, typeof list>();
    for (const t of list) {
      const k = t.date || "no-date";
      if (!map.has(k)) map.set(k, []);
      map.get(k)!.push(t);
    }
    return Array.from(map.entries());
  }, [list]);

  return (
    <div>
      <AppHeader title="Upcoming" subtitle="Plan your week" search={q} onSearch={setQ} />
      <div className="mt-4 space-y-6">
        {grouped.length === 0 && (
          <p className="mt-16 text-center text-sm text-muted-foreground">
            Nothing scheduled. Tap + to add a task.
          </p>
        )}
        {grouped.map(([date, items]) => (
          <section key={date}>
            <h3 className="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              {date === "no-date" ? "No date" : formatDateLabel(date)}
            </h3>
            <ul className="space-y-3">
              {items.map((t) => (
                <li key={t.id}>
                  <TaskItem task={t} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
