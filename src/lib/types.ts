export type Priority = "Low" | "Medium" | "High";

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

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
}

export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];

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
