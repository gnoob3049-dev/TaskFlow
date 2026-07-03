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
}

export const PRIORITIES: Priority[] = ["Low", "Medium", "High"];
