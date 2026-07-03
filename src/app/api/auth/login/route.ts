import { NextRequest } from "next/server";
import { db } from "@/lib/db";
import { comparePassword, signToken } from "@/lib/auth";
import type { User } from "@/lib/types";

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return Response.json({ error: "Invalid request body." }, { status: 400 });
    }

    const email: string = (body.email ?? "").toString().trim().toLowerCase();
    const password: string = (body.password ?? "").toString();

    if (!isValidEmail(email)) {
      return Response.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (!password) {
      return Response.json({ error: "Password is required." }, { status: 400 });
    }

    const user = await db.user.findUnique({ where: { email } });
    if (!user) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const ok = await comparePassword(password, user.password);
    if (!ok) {
      return Response.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = signToken(user.id, user.email);

    const safeUser: User = {
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt.toISOString(),
    };

    return Response.json({ token, user: safeUser }, { status: 200 });
  } catch (err) {
    console.error("[login] error:", err);
    return Response.json(
      { error: "Something went wrong during login." },
      { status: 500 }
    );
  }
}
