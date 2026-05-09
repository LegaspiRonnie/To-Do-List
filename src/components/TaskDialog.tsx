import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Plus, Bell } from "lucide-react";
import { useStore, type Task, type Priority, type Repeat } from "@/lib/store";
import { todayISO } from "@/lib/date";
import { ensurePermission } from "@/lib/notifications";
import { toast } from "sonner";

interface Props {
  task?: Task;
  trigger?: React.ReactNode;
  defaultDate?: string;
  open?: boolean;
  onOpenChange?: (o: boolean) => void;
}

export function TaskDialog({ task, trigger, defaultDate, open, onOpenChange }: Props) {
  const isEdit = !!task;
  const addTask = useStore((s) => s.addTask);
  const updateTask = useStore((s) => s.updateTask);
  const categories = useStore((s) => s.categories);
  const addCategory = useStore((s) => s.addCategory);

  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const [title, setTitle] = useState("");
  const [notes, setNotes] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [category, setCategory] = useState("Personal");
  const [repeat, setRepeat] = useState<Repeat>("none");
  const [reminder, setReminder] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setTitle(task?.title ?? "");
    setNotes(task?.notes ?? "");
    setDate(task?.date ?? defaultDate ?? todayISO());
    setTime(task?.time ?? "");
    setPriority(task?.priority ?? "medium");
    setCategory(task?.category ?? "Personal");
    setRepeat(task?.repeat ?? "none");
    setReminder(task?.reminder ?? false);
  }, [isOpen, task, defaultDate]);

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error("Title is required");
      return;
    }
    if (reminder) {
      const ok = await ensurePermission();
      if (!ok) toast.message("Notifications blocked", { description: "Reminder will not fire." });
    }
    if (!categories.includes(category)) addCategory(category);

    if (isEdit && task) {
      updateTask(task.id, { title, notes, date, time, priority, category, repeat, reminder });
      toast.success("Task updated");
    } else {
      addTask({ title, notes, date, time, priority, category, repeat, reminder });
      toast.success("Task added");
    }
    setOpen(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={setOpen}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit task" : "New task"}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Input
              autoFocus
              placeholder="What needs doing?"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="h-12 rounded-xl text-base"
            />
          </div>
          <Textarea
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="resize-none rounded-xl"
            rows={2}
          />
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Date</Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Time</Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Priority</Label>
              <Select value={priority} onValueChange={(v) => setPriority(v as Priority)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground">Repeat</Label>
              <Select value={repeat} onValueChange={(v) => setRepeat(v as Repeat)}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No repeat</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground">Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((c) => (
                  <SelectItem key={c} value={c}>
                    {c}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center justify-between rounded-xl border border-border bg-muted/40 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              <Label className="cursor-pointer text-sm">Reminder notification</Label>
            </div>
            <Switch checked={reminder} onCheckedChange={setReminder} />
          </div>
          <Button
            onClick={handleSubmit}
            className="h-12 w-full rounded-xl text-base font-semibold"
          >
            {isEdit ? "Save changes" : "Add task"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function FabAddButton() {
  return (
    <TaskDialog
      trigger={
        <button
          aria-label="Add task"
          className="safe-bottom fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-primary to-primary-glow text-primary-foreground shadow-[var(--shadow-fab)] transition-transform hover:scale-105 active:scale-95"
        >
          <Plus className="h-7 w-7" />
        </button>
      }
    />
  );
}
