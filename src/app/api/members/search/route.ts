import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function getCurrentMember(headersIn: Headers) {
  const session = await auth.api.getSession({ headers: headersIn }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (!userId) return null;

  const byUser = await prisma.member.findUnique({ where: { userId: String(userId) } });
  if (byUser) return byUser;

  const user = await prisma.user.findUnique({
    where: { id: String(userId) },
    select: { email: true },
  });
  if (!user?.email) return null;

  return prisma.member.findUnique({ where: { email: user.email } });
}

export async function GET(req: Request) {
  try {
    const me = await getCurrentMember(req.headers);
    if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const url = new URL(req.url);
    const q = (url.searchParams.get("q") || "").trim();
    if (!q) return NextResponse.json({ items: [] });

    const items = await prisma.member.findMany({
      where: {
        AND: [
          { id: { not: me.id } },
          { NOT: { user: { role: "ADMIN" } } }, 
          {
            OR: [
              { name: { contains: q } },
              { company: { contains: q } },
            ],
          },
        ],
      },
      select: { id: true, name: true, company: true },
      orderBy: { name: "asc" },
      take: 10,
    });

    return NextResponse.json({ items });
  } catch (err) {
    console.error("GET /api/members/search error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}