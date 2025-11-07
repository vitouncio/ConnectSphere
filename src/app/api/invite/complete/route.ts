import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get("token");
    if (!token) {
      return NextResponse.json({ error: "token_required" }, { status: 400 });
    }

    const invite = await prisma.invite.findUnique({
      where: { token },
      include: { application: true },
    });

    if (!invite) return NextResponse.json({ error: "invalid_token" }, { status: 404 });
    if (invite.used) return NextResponse.json({ error: "used_token" }, { status: 400 });
    if (invite.expiresAt < new Date()) {
      return NextResponse.json({ error: "expired_token" }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      invite: {
        token: invite.token,
        application: invite.application
          ? {
              id: invite.application.id,
              name: invite.application.name,
              email: invite.application.email,
              company: invite.application.company,
              phone: invite.application.phone,
            }
          : null,
        expiresAt: invite.expiresAt,
      },
    });
  } catch (err) {
    console.error("GET /api/invite/complete error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({ headers: req.headers }).catch(() => null);
    const sessionUserId =
      (session as any)?.session?.userId ||
      (session as any)?.user?.id ||
      undefined;

    const body = await req.json();
    const { token, name, email, phone, company } = body || {};

    if (!token || !name || !email) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }

    const invite = await prisma.invite.findUnique({
      where: { token },
      include: { application: true },
    });

    if (!invite || invite.used) {
      return NextResponse.json({ error: "invalid_or_used" }, { status: 400 });
    }

    if (invite.expiresAt < new Date()) {
      return NextResponse.json({ error: "expired_token" }, { status: 400 });
    }

    const existingByEmail = await prisma.member.findUnique({ where: { email } });

    const member = existingByEmail
      ? await prisma.member.update({
          where: { id: existingByEmail.id },
          data: {
            name: String(name),
            phone: phone ? String(phone) : null,
            company: company ? String(company) : null,
            applicationId: invite.applicationId ?? undefined,
            userId: sessionUserId ? String(sessionUserId) : existingByEmail.userId,
            status: "ACTIVE",
          },
        })
      : await prisma.member.create({
          data: {
            name: String(name),
            email: String(email),
            phone: phone ? String(phone) : null,
            company: company ? String(company) : null,
            applicationId: invite.applicationId ?? undefined,
            userId: sessionUserId ? String(sessionUserId) : null,
            status: "ACTIVE",
          },
        });

    await prisma.invite.update({
      where: { id: invite.id },
      data: { used: true },
    });

    return NextResponse.json({ ok: true, member: { id: member.id } });
  } catch (err) {
    console.error("POST /api/invite/complete error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}