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
 * PUT /api/tasks/:id
 * Updates a task owned by the authenticated user.
 */
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAuth(req);
  if (!auth) return unauthorizedResponse();

  try {
    const { id } = await params;
    const body = await req.json().catch(() => null);
    if (!body) {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }

    const existing = await db.task.findUnique({ where: { id } });
    if (!existing || existing.userId !== auth.userId) {
      return Response.json({ error: "Task not found." }, { status: 404 });
    }

    const data: Record<string, unknown> = {};

    if (typeof body.title === "string") {
      const title = body.title.trim();
      if (!title) {
        return Response.json(
          { error: "Title cannot be empty." },
          { status: 400 }
        );
      }
      data.title = title;
    }

    if (body.description !== undefined) {
      data.description = body.description
        ? String(body.description).trim()
        : null;
    }

    if (body.dueDate !== undefined) {
      if (body.dueDate === null || body.dueDate === "") {
        data.dueDate = null;
      } else {
        const d = new Date(body.dueDate);
        if (!isNaN(d.getTime())) data.dueDate = d;
      }
    }

    if (body.priority !== undefined) {
      data.priority = VALID_PRIORITIES.includes(body.priority)
        ? (body.priority as Priority)
        : "Medium";
    }

    if (typeof body.done === "boolean") {
      data.done = body.done;
    }

    if (typeof body.archived === "boolean") {
      data.archived = body.archived;
    }

    if (body.tags !== undefined) {
      let tags: string[] = [];
      if (Array.isArray(body.tags)) {
        tags = body.tags
          .map((x: unknown) => String(x).trim())
          .filter(Boolean)
          .slice(0, 8);
      }
      data.tags = JSON.stringify(tags);
    }

    // Time tracking: start/stop the timer.
    if (body.timerAction === "start") {
      // Stop any other running timers for this user first.
      await db.task.updateMany({
        where: { userId: auth.userId, timerStartedAt: { not: null } },
        data: {
          timerStartedAt: null,
          // We can't easily compute elapsed in updateMany, so we'll
          // handle the accumulated time on the client side for now.
        },
      });
      data.timerStartedAt = new Date();
    } else if (body.timerAction === "stop") {
      if (existing.timerStartedAt) {
        const elapsed = Date.now() - existing.timerStartedAt.getTime();
        data.trackedMs = existing.trackedMs + elapsed;
      }
      data.timerStartedAt = null;
    } else if (body.timerAction === "reset") {
      data.trackedMs = 0;
      data.timerStartedAt = null;
    }

    // Dependencies (blockedBy).
    if (body.blockedBy !== undefined) {
      let blockedBy: string[] = [];
      if (Array.isArray(body.blockedBy)) {
        blockedBy = body.blockedBy
          .filter((x: unknown) => typeof x === "string")
          .filter(Boolean)
          .slice(0, 10);
      }
      data.blockedBy = JSON.stringify(blockedBy);
    }

    // Recurrence.
    if (body.recurrence !== undefined) {
      const valid = ["none", "daily", "weekly", "monthly"];
      data.recurrence = valid.includes(body.recurrence)
        ? body.recurrence
        : "none";
    }

    // When marking a recurring task done, advance the due date + reopen.
    if (body.done === true && existing.recurrence !== "none" && existing.dueDate) {
      const d = new Date(existing.dueDate);
      switch (existing.recurrence) {
        case "daily":
          d.setDate(d.getDate() + 1);
          break;
        case "weekly":
          d.setDate(d.getDate() + 7);
          break;
        case "monthly":
          d.setMonth(d.getMonth() + 1);
          break;
      }
      data.dueDate = d;
      data.done = false; // reopen with the new due date
    }

    const updated = await db.task.update({
      where: { id },
      data,
    });

    return Response.json({ task: serialize(updated) }, { status: 200 });
  } catch (err) {
    console.error("[tasks PUT] error:", err);
    return Response.json(
      { error: "Failed to update task." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/tasks/:id
 * Deletes a task owned by the authenticated user.
 */
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await verifyAuth(req);
  if (!auth) return unauthorizedResponse();

  try {
    const { id } = await params;

    const existing = await db.task.findUnique({ where: { id } });
    if (!existing || existing.userId !== auth.userId) {
      return Response.json({ error: "Task not found." }, { status: 404 });
    }

    await db.task.delete({ where: { id } });

    return Response.json(
      { success: true, id },
      { status: 200 }
    );
  } catch (err) {
    console.error("[tasks DELETE] error:", err);
    return Response.json(
      { error: "Failed to delete task." },
      { status: 500 }
    );
  }
}
