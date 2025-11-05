import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";

function isAdmin(req: Request) {
  const configured = process.env.ADMIN_KEY || "";
  const fromHeader = req.headers.get("x-admin-key") || "";
  return configured && fromHeader === configured;
}

export async function GET(req: Request) {
  try {
    if (!isAdmin(req)) {
      return NextResponse.json({ error: "não autorizado" }, { status: 401 });
    }

    const url = new URL(req.url);
    const status = url.searchParams.get("status") as keyof typeof ApplicationStatus | null;

    const where =
      status && ApplicationStatus[status]
        ? { status: ApplicationStatus[status] }
        : undefined;

    const items = await prisma.application.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(items);
  } catch (err) {
    console.error("GET /api/admin/applications error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}