import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token, name, email, phone, company } = body || {};

    if (!token || !name || !email) {
      return NextResponse.json({ error: "token, nome e email requeridos" }, { status: 400 });
    }

    const invite = await prisma.invite.findUnique({
      where: { token },
      include: { application: true },
    });

    if (!invite || invite.used) {
      return NextResponse.json({ error: "invalid_token" }, { status: 400 });
    }

    if (invite.expiresAt < new Date()) {
      return NextResponse.json({ error: "expired_token" }, { status: 400 });
    }

    const member = await prisma.member.create({
      data: {
        name: String(name),
        email: String(email),
        phone: phone ? String(phone) : null,
        company: company ? String(company) : null,
        applicationId: invite.applicationId ?? undefined,
      },
    });

    await prisma.invite.update({
      where: { id: invite.id },
      data: { used: true },
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return NextResponse.json({ error: "email_already_registered" }, { status: 409 });
    }
    console.error("POST /api/invite/complete error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}