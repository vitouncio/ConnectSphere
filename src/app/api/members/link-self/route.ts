import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: req.headers }).catch(() => null);
    const userId =
      (session as any)?.session?.userId ||
      (session as any)?.user?.id ||
      undefined;

    if (!userId) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const body = (await req.json().catch(() => null)) as { company?: string; name?: string; phone?: string } | null;
    const companyFromBody = body?.company?.trim();
    const nameFromBody = body?.name?.trim();
    const phoneFromBody = body?.phone?.trim();

    const user = await prisma.user.findUnique({
      where: { id: String(userId) },
      select: { id: true, name: true, email: true },
    });
    if (!user?.email) {
      return NextResponse.json({ error: "user_without_email" }, { status: 400 });
    }

    const existingByUser = await prisma.member.findUnique({ where: { userId: user.id } });
    if (existingByUser) {
      const updated = await prisma.member.update({
        where: { id: existingByUser.id },
        data: {
          company: companyFromBody ?? existingByUser.company,
          name: nameFromBody ?? existingByUser.name,
          phone: phoneFromBody ?? existingByUser.phone,
        },
      });
      return NextResponse.json({ member: updated, linked: true });
    }

    const existingByEmail = await prisma.member.findUnique({ where: { email: user.email } });
    if (existingByEmail) {
      const updated = await prisma.member.update({
        where: { id: existingByEmail.id },
        data: {
          userId: user.id,
          name: nameFromBody || existingByEmail.name || user.name || existingByEmail.email,
          company: companyFromBody ?? existingByEmail.company,
          phone: phoneFromBody ?? existingByEmail.phone,
        },
      });
      return NextResponse.json({ member: updated, linked: true });
    }

    const created = await prisma.member.create({
      data: {
        userId: user.id,
        name: nameFromBody || user.name || user.email,
        email: user.email,
        company: companyFromBody || null,
        phone: phoneFromBody || null,
        status: "ACTIVE",
      },
    });

    return NextResponse.json({ member: created, linked: true });
  } catch (err) {
    console.error("POST /api/members/link-self error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}