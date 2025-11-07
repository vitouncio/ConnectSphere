import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function isAdmin(headersIn: Headers) {
  const session = await auth.api.getSession({ headers: headersIn }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;
  if (!userId) return false;

  const user = await prisma.user.findUnique({
    where: { id: String(userId) },
    select: { role: true },
  });
  return user?.role === "ADMIN";
}

export async function GET(req: Request) {
  try {
    const ok = await isAdmin(req.headers);
    if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const items = await prisma.application.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        company: true,
        message: true,
        status: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 100,
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/admin/applications error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}