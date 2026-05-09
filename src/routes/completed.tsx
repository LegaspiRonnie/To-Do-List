import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useStore } from "@/lib/store";
import { TaskList } from "@/components/TaskList";
import { AppHeader } from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";

export const Route = createFileRoute("/completed")({
  component: CompletedPage,
});

function CompletedPage() {
  const tasks = useStore((s) => s.tasks);
  const clear = useStore((s) => s.clearCompleted);
  const completed = useMemo(() => tasks.filter((t) => t.completed), [tasks]);

  return (
    <div>
      <AppHeader title="Completed" subtitle={`${completed.length} done`} />
      {completed.length > 0 && (
        <div className="mt-3 flex justify-end">
          <Button variant="ghost" size="sm" onClick={clear} className="text-destructive">
            <Trash2 className="mr-1 h-4 w-4" /> Clear all
          </Button>
        </div>
      )}
      <div className="mt-3">
        <TaskList
          tasks={completed}
          emptyTitle="Nothing completed yet"
          emptyHint="Finished tasks will appear here."
        />
      </div>
    </div>
  );
}
