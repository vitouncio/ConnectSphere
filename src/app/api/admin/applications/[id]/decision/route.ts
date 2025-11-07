import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { randomBytes } from "crypto"; // + importar

async function isAdmin(headersIn: Headers) {
  const session = await auth.api.getSession({ headers: headersIn }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;
  if (!userId) return false;
  const user = await prisma.user.findUnique({ where: { id: String(userId) }, select: { role: true } });
  return user?.role === "ADMIN";
}

export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  try {
    const ok = await isAdmin(req.headers);
    if (!ok) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const { id } = await ctx.params;
    if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });

    const body = (await req.json().catch(() => null)) as { action?: "accept" | "reject" } | null;
    const action = body?.action;
    if (action !== "accept" && action !== "reject") {
      return NextResponse.json({ error: "invalid_action" }, { status: 400 });
    }

    const app = await prisma.application.findUnique({ where: { id }, select: { id: true, status: true } });
    if (!app) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (app.status !== "PENDING") {
      return NextResponse.json({ error: "already_decided" }, { status: 400 });
    }

    const updated = await prisma.application.update({
      where: { id },
      data: { status: action === "accept" ? "ACCEPTED" : "REJECTED" },
      select: { id: true, status: true },
    });

    // >>> gerar/registrar token quando aprovar
    if (updated.status === "ACCEPTED") {
      const now = new Date();
      const existing = await prisma.invite.findFirst({
        where: { applicationId: id, used: false, expiresAt: { gt: now } },
        select: { id: true, token: true },
      });

      let token = existing?.token;
      if (!token) {
        token = randomBytes(32).toString("hex"); // 64 chars
        const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7); // 7 dias
        await prisma.invite.create({
          data: { token, applicationId: id, used: false, expiresAt },
          select: { id: true },
        });
      }

      console.log(`\n-------------------------\n[ADMIN] Convite gerado para application:\n ${token}\n------------------\n`);
    }
    // <<<

    return NextResponse.json({ ok: true, application: updated });
  } catch (err) {
    console.error("POST /api/admin/applications/[id]/decision error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}