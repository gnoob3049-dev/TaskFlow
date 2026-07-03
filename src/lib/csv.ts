import type { Task } from "@/lib/types";

function escapeCsv(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

/**
 * Build a CSV string from a list of tasks.
 */
export function tasksToCsv(tasks: Task[]): string {
  const headers = ["Title", "Description", "Priority", "Status", "Due Date", "Created At"];
  const rows = tasks.map((t) =>
    [
      escapeCsv(t.title),
      escapeCsv(t.description ?? ""),
      t.priority,
      t.done ? "Completed" : "Active",
      formatDate(t.dueDate),
      formatDate(t.createdAt),
    ].join(",")
  );
  return [headers.join(","), ...rows].join("\n");
}

/**
 * Trigger a browser download of the tasks as a CSV file.
 */
export function downloadTasksCsv(tasks: Task[]): void {
  const csv = tasksToCsv(tasks);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `taskflow-export-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
