export type Priority = "Low" | "Medium" | "High";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export type Recurrence = "none" | "daily" | "weekly" | "monthly";

export interface Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: string | null;
  priority: Priority;
  done: boolean;
  archived: boolean;
  tags: string[];
  parentId: string | null;
  order: number;
  trackedMs: number;
  timerStartedAt: string | null;
  blockedBy: string[];
  recurrence: Recurrence;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface TaskInput {
  title: string;
  description?: string;
  dueDate?: string | null;
  priority?: Priority;
  done?: boolean;
  archived?: boolean;
  tags?: string[];
  parentId?: string | null;
  timerAction?: "start" | "stop" | "reset";
  blockedBy?: string[];
  recurrence?: Recurrence;
}

export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

export const RECURRENCES: Recurrence[] = ["none", "daily", "weekly", "monthly"];

/** Compute the next due date for a recurring task. */
export function nextRecurrenceDate(
  currentDue: string,
  recurrence: Recurrence
): string {
  const d = new Date(currentDue);
  switch (recurrence) {
    case "daily":
      d.setDate(d.getDate() + 1);
      break;
    case "weekly":
      d.setDate(d.getDate() + 7);
      break;
    case "monthly":
      d.setMonth(d.getMonth() + 1);
      break;
    default:
      return currentDue;
  }
  return d.toISOString();
}

/** Preset tag colors — deterministic per-tag via a hash. */
export const TAG_COLORS = [
  { name: "yellow", bg: "bg-[var(--yellow)]", text: "text-black" },
  { name: "blue", bg: "bg-[var(--blue)]", text: "text-white" },
  { name: "pink", bg: "bg-[var(--pink)]", text: "text-white" },
  { name: "mint", bg: "bg-[var(--mint)]", text: "text-black" },
  { name: "ink", bg: "bg-foreground", text: "text-background" },
] as const;

/** Deterministically pick a tag color from its string value. */
export function tagColor(tag: string): (typeof TAG_COLORS)[number] {
  let h = 0;
  for (let i = 0; i < tag.length; i++) h = (h * 31 + tag.charCodeAt(i)) | 0;
  return TAG_COLORS[Math.abs(h) % TAG_COLORS.length];
}

/** Format milliseconds as H:MM:SS or MM:SS. */
export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${m}:${String(s).padStart(2, "0")}`;
}

/** Compute the live tracked time including a running timer. */
export function liveTrackedMs(task: Task): number {
  if (!task.timerStartedAt) return task.trackedMs;
  return task.trackedMs + (Date.now() - new Date(task.timerStartedAt).getTime());
}

/** Check if a task is blocked by incomplete dependencies. */
export function isBlocked(task: Task, allTasks: Task[]): boolean {
  if (task.blockedBy.length === 0) return false;
  return task.blockedBy.some((id) => {
    const dep = allTasks.find((t) => t.id === id);
    return dep ? !dep.done : false;
  });
}
