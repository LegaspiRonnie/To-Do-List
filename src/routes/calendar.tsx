import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { Calendar } from "@/components/ui/calendar";
import { TaskList } from "@/components/TaskList";
import { AppHeader } from "@/components/AppHeader";
import { format } from "date-fns";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/calendar")({
  component: CalendarPage,
});

function CalendarPage() {
  const tasks = useStore((s) => s.tasks);
  const [date, setDate] = useState<Date | undefined>(new Date());

  const dayTasks = useMemo(() => {
    if (!date) return [];
    const iso = format(date, "yyyy-MM-dd");
    return tasks.filter((t) => t.date === iso);
  }, [tasks, date]);

  const taskDays = useMemo(() => {
    const set = new Set<string>();
    tasks.forEach((t) => t.date && set.add(t.date));
    return set;
  }, [tasks]);

  return (
    <div>
      <AppHeader title="Calendar" subtitle="Browse and schedule" />
      <div className="mt-3 rounded-2xl border border-border bg-card p-2 shadow-[var(--shadow-soft)]">
        <Calendar
          mode="single"
          selected={date}
          onSelect={setDate}
          showOutsideDays
          className={cn("p-3 pointer-events-auto w-full")}
          modifiers={{
            hasTask: (d) => taskDays.has(format(d, "yyyy-MM-dd")),
          }}
          modifiersClassNames={{
            hasTask:
              "relative after:absolute after:bottom-1 after:left-1/2 after:-translate-x-1/2 after:h-1 after:w-1 after:rounded-full after:bg-primary",
          }}
        />
      </div>
      <h3 className="mb-2 mt-5 text-sm font-semibold text-muted-foreground">
        {date ? format(date, "EEEE, MMMM d") : "Select a date"}
      </h3>
      <TaskList tasks={dayTasks} emptyTitle="No tasks this day" emptyHint="Tap + to schedule one." />
    </div>
  );
}
