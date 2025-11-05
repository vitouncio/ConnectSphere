import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";
import { randomBytes } from "crypto";

function isAdmin(req: Request) {
  const configured = process.env.ADMIN_KEY || "";
  const fromHeader = req.headers.get("x-admin-key") || "";
  return configured && fromHeader === configured;
}

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json({ error: "não autorizado" }, { status: 401 });
    }

    const id = params.id;
    const { action } = await req.json();

    const application = await prisma.application.findUnique({ where: { id } });
    if (!application) {
      return NextResponse.json({ error: "not_found" }, { status: 404 });
    }

    if (action === "reject") {
      const updated = await prisma.application.update({
        where: { id },
        data: { status: ApplicationStatus.REJECTED },
      });
      return NextResponse.json({ application: updated });
    }

    if (action === "accept") {
      const updated = await prisma.application.update({
        where: { id },
        data: { status: ApplicationStatus.ACCEPTED },
      });

      const token = randomBytes(16).toString("hex");
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

      const invite = await prisma.invite.upsert({
        where: { applicationId: id },
        update: { token, expiresAt, used: false },
        create: {
          token,
          expiresAt,
          application: { connect: { id } },
        },
      });

      const base = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const link = `${base}/invite?token=${token}`;
      console.log(`INVITE LINK (simulado): ${link}`);

      return NextResponse.json({ application: updated, invite });
    }

    return NextResponse.json({ error: "invalid_action" }, { status: 400 });
  } catch (err) {
    console.error("PATCH /api/admin/applications/:id/decision error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}