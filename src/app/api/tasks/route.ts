import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { verifyAuth, unauthorizedResponse } from "@/lib/auth";
import type { Priority, Task } from "@/lib/types";

const VALID_PRIORITIES: Priority[] = ["Low", "Medium", "High"];

function serialize(t: {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  priority: string;
  done: boolean;
  archived: boolean;
  tags: string;
  parentId: string | null;
  order: number;
  trackedMs: number;
  timerStartedAt: Date | null;
  blockedBy: string;
  recurrence: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
}): Task {
  let tags: string[] = [];
  try {
    const parsed = JSON.parse(t.tags);
    if (Array.isArray(parsed)) tags = parsed.filter((x) => typeof x === "string").map((x) => x.trim()).filter(Boolean);
  } catch {
    tags = [];
  }
  let blockedBy: string[] = [];
  try {
    const parsed = JSON.parse(t.blockedBy || "[]");
    if (Array.isArray(parsed)) blockedBy = parsed.filter((x) => typeof x === "string").filter(Boolean);
  } catch {
    blockedBy = [];
  }
  return {
    id: t.id,
    title: t.title,
    description: t.description,
    dueDate: t.dueDate ? t.dueDate.toISOString() : null,
    priority: t.priority as Priority,
    done: t.done,
    archived: t.archived,
    tags,
    parentId: t.parentId,
    order: t.order,
    trackedMs: t.trackedMs,
    timerStartedAt: t.timerStartedAt ? t.timerStartedAt.toISOString() : null,
    blockedBy,
    recurrence: (t.recurrence as Task["recurrence"]) || "none",
    userId: t.userId,
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
  };
}

/**
 * GET /api/tasks
 * Returns all tasks for the authenticated user (filtered by userId on backend).
 * Query param `archived=true` includes archived tasks; by default excludes them.
 */
export async function GET(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return unauthorizedResponse();

  try {
    const url = new URL(req.url);
    const includeArchived = url.searchParams.get("archived") === "true";
    const tasks = await db.task.findMany({
      where: includeArchived
        ? { userId: auth.userId }
        : { userId: auth.userId, archived: false },
      orderBy: [{ order: "asc" }, { done: "asc" }, { createdAt: "desc" }],
    });
    return Response.json({ tasks: tasks.map(serialize) }, { status: 200 });
  } catch (err) {
    console.error("[tasks GET] error:", err);
    return Response.json(
      { error: "Failed to fetch tasks." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/tasks
 * Creates a new task for the authenticated user.
 */
export async function POST(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return unauthorizedResponse();

  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }

    const title: string = (body.title ?? "").toString().trim();
    if (!title) {
      return Response.json(
        { error: "Title is required." },
        { status: 400 }
      );
    }

    const description: string | null = body.description
      ? String(body.description).trim()
      : null;

    let dueDate: Date | null = null;
    if (body.dueDate) {
      const d = new Date(body.dueDate);
      if (!isNaN(d.getTime())) dueDate = d;
    }

    const priority: Priority = VALID_PRIORITIES.includes(body.priority)
      ? (body.priority as Priority)
      : "Medium";

    const done: boolean = Boolean(body.done);

    // tags: accept string[] and store as JSON string (SQLite has no array).
    let tags: string[] = [];
    if (Array.isArray(body.tags)) {
      tags = body.tags
        .map((x: unknown) => String(x).trim())
        .filter(Boolean)
        .slice(0, 8); // cap at 8 tags
    }

    // parentId: if provided, verify the parent belongs to the same user.
    let parentId: string | null = null;
    if (typeof body.parentId === "string" && body.parentId) {
      const parent = await db.task.findUnique({
        where: { id: body.parentId },
      });
      if (parent && parent.userId === auth.userId && !parent.parentId) {
        parentId = body.parentId;
      }
    }

    // Recurrence.
    const validRecurrences = ["none", "daily", "weekly", "monthly"];
    const recurrence: string = validRecurrences.includes(body.recurrence)
      ? body.recurrence
      : "none";

    const task = await db.task.create({
      data: {
        title,
        description,
        dueDate,
        priority,
        done,
        tags: JSON.stringify(tags),
        parentId,
        recurrence,
        userId: auth.userId,
      },
    });

    return Response.json({ task: serialize(task) }, { status: 201 });
  } catch (err) {
    console.error("[tasks POST] error:", err);
    return Response.json(
      { error: "Failed to create task." },
      { status: 500 }
    );
  }
}
