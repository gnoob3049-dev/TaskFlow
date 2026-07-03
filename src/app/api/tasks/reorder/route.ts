import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { verifyAuth, unauthorizedResponse } from "@/lib/auth";

/**
 * PUT /api/tasks/reorder
 * Bulk-updates the `order` field for a list of tasks.
 * Body: { orderedIds: string[] } — the new desired order (top-level tasks only).
 */
export async function PUT(req: NextRequest) {
  const auth = await verifyAuth(req);
  if (!auth) return unauthorizedResponse();

  try {
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.orderedIds)) {
      return Response.json(
        { error: "orderedIds array is required." },
        { status: 400 }
      );
    }

    const orderedIds: string[] = body.orderedIds.filter(
      (x: unknown) => typeof x === "string"
    );

    if (orderedIds.length === 0) {
      return Response.json({ success: true }, { status: 200 });
    }

    // Verify all tasks belong to the user + are top-level (no subtasks).
    const tasks = await db.task.findMany({
      where: {
        id: { in: orderedIds },
        userId: auth.userId,
        parentId: null,
      },
      select: { id: true },
    });

    const validIds = new Set(tasks.map((t) => t.id));

    // Update each task's order in a transaction.
    await db.$transaction(
      orderedIds.map((id, index) =>
        validIds.has(id)
          ? db.task.update({
              where: { id },
              data: { order: index },
            })
          : Promise.resolve()
      )
    );

    return Response.json({ success: true }, { status: 200 });
  } catch (err) {
    console.error("[tasks reorder] error:", err);
    return Response.json(
      { error: "Failed to reorder tasks." },
      { status: 500 }
    );
  }
}
