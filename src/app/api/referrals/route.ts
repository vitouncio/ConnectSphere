import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function getCurrentMember(headersIn: Headers) {
  const session = await auth.api.getSession({ headers: headersIn }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (userId) {
    const byUser = await prisma.member.findUnique({ where: { userId: String(userId) } });
    if (byUser) return byUser;
  }

  const user = userId
    ? await prisma.user.findUnique({ where: { id: String(userId) }, select: { email: true } })
    : null;

  const email = user?.email;
  if (!email) return null;

  return prisma.member.findUnique({ where: { email } });
}

export async function GET(req: Request) {
  try {
    const me = await getCurrentMember(req.headers);
    if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const url = new URL(req.url);
    const box = (url.searchParams.get("box") || "sent") as "sent" | "received";

    const where = box === "sent" ? { fromMemberId: me.id } : { toMemberId: me.id };

    const referrals = await prisma.referral.findMany({
      where,
      orderBy: { createdAt: "desc" },
      include:
        box === "sent"
          ? { toMember: { select: { name: true, company: true } } }
          : { fromMember: { select: { name: true, company: true } } },
    });

    return NextResponse.json({ referrals });
  } catch (err) {
    console.error("GET /api/referrals error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const member = await getCurrentMember(req.headers);
    if (!member) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const body = (await req.json().catch(() => null)) as { id?: string; status?: string } | null;
    const id = body?.id;
    const status = body?.status as "NEW" | "IN_CONTACT" | "CLOSED" | "REJECTED" | undefined;

    if (!id || !status) {
      return NextResponse.json({ error: "invalid_body" }, { status: 400 });
    }

    const ref = await prisma.referral.findUnique({
      where: { id },
      select: { id: true, fromMemberId: true, toMemberId: true },
    });
    if (!ref || (ref.fromMemberId !== member.id && ref.toMemberId !== member.id)) {
      return NextResponse.json({ error: "forbidden" }, { status: 403 });
    }

    const updated = await prisma.referral.update({
      where: { id },
      data: { status },
      select: { id: true, status: true },
    });

    return NextResponse.json({ referral: updated });
  } catch (err) {
    console.error("PATCH /api/referrals error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const me = await getCurrentMember(req.headers);
    if (!me) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

    const body = (await req.json().catch(() => null)) as {
      toMemberId?: string;
      contact?: string;
      description?: string;
    } | null;

    const toMemberId = String(body?.toMemberId || "").trim();
    const contact = String(body?.contact || "").trim();
    const description = String(body?.description || "").trim();

    if (!toMemberId || !contact || !description) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    if (toMemberId === me.id) {
      return NextResponse.json({ error: "cannot_refer_self" }, { status: 400 });
    }
    if (contact.length > 120 || description.length > 500) {
      return NextResponse.json({ error: "too_long" }, { status: 400 });
    }

    const toMember = await prisma.member.findUnique({
      where: { id: toMemberId },
      include: { user: { select: { role: true } } },
    });
    if (!toMember) return NextResponse.json({ error: "member_not_found" }, { status: 404 });

    if (toMember.user?.role === "ADMIN") {
      return NextResponse.json({ error: "cannot_refer_admin" }, { status: 400 });
    }

    const created = await prisma.referral.create({
      data: {
        fromMemberId: me.id,
        toMemberId,
        contact,
        description,
        status: "NEW",
      },
      select: { id: true, status: true, createdAt: true },
    });

    return NextResponse.json({ referral: created }, { status: 201 });
  } catch (err) {
    console.error("POST /api/referrals error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}