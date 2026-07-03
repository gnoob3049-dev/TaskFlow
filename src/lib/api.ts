import axios from "axios";
import type { AuthResponse, Task, TaskInput, User } from "@/lib/types";

const api = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
});

/**
 * Attach the JWT from localStorage to every request as a Bearer token.
 */
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem("taskflow_token");
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

export const authApi = {
  register: async (name: string, email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/register", {
      name,
      email,
      password,
    });
    return data;
  },
  login: async (email: string, password: string) => {
    const { data } = await api.post<AuthResponse>("/auth/login", {
      email,
      password,
    });
    return data;
  },
};

export const taskApi = {
  list: async (archived = false) => {
    const { data } = await api.get<{ tasks: Task[] }>(
      `/tasks${archived ? "?archived=true" : ""}`
    );
    return data.tasks;
  },
  create: async (input: TaskInput) => {
    const { data } = await api.post<{ task: Task }>("/tasks", input);
    return data.task;
  },
  update: async (id: string, input: Partial<TaskInput>) => {
    const { data } = await api.put<{ task: Task }>(`/tasks/${id}`, input);
    return data.task;
  },
  remove: async (id: string) => {
    await api.delete(`/tasks/${id}`);
    return id;
  },
  reorder: async (orderedIds: string[]) => {
    await api.put("/tasks/reorder", { orderedIds });
  },
};

export { api };
export type { User, Task, TaskInput, AuthResponse };
