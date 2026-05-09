import type { Task } from "./store";

const scheduled = new Map<string, number>();

export async function ensurePermission(): Promise<boolean> {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission === "granted") return true;
  if (Notification.permission === "denied") return false;
  const res = await Notification.requestPermission();
  return res === "granted";
}

export function cancel(id: string) {
  const handle = scheduled.get(id);
  if (handle) {
    clearTimeout(handle);
    scheduled.delete(id);
  }
}

export function scheduleTask(task: Task) {
  if (typeof window === "undefined") return;
  cancel(task.id);
  if (!task.reminder || task.completed || !task.date) return;
  const time = task.time || "09:00";
  const target = new Date(`${task.date}T${time}:00`).getTime();
  const delay = target - Date.now();
  if (delay <= 0 || delay > 2_147_000_000) return; // setTimeout max ~24.8 days
  const handle = window.setTimeout(() => {
    fire(task);
    scheduled.delete(task.id);
  }, delay);
  scheduled.set(task.id, handle);
}

export function rescheduleAll(tasks: Task[]) {
  scheduled.forEach((h) => clearTimeout(h));
  scheduled.clear();
  tasks.forEach(scheduleTask);
}

function fire(task: Task) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;
  try {
    const n = new Notification(task.title, {
      body: task.notes || "Reminder",
      tag: task.id,
      icon: "/icon-192.png",
      badge: "/icon-192.png",
    });
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate?.([200, 100, 200]);
    }
    n.onclick = () => {
      window.focus();
      n.close();
    };
  } catch {
    /* ignore */
  }
}
