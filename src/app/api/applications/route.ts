import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ApplicationStatus } from "@prisma/client";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, company, message } = body || {};
    if (!name || !email) {
      return NextResponse.json({ error: "Nome e email são obrigatórios" }, { status: 400 });
    }

    const app = await prisma.application.create({
      data: {
        name: String(name),
        email: String(email),
        phone: phone ? String(phone) : null,
        company: company ? String(company) : null,
        message: message ? String(message) : null,
        status: ApplicationStatus.PENDING,
      },
    });

    return NextResponse.json(app, { status: 201 });
  } catch (err) {
    console.error("POST /api/applications error:", err);
    return NextResponse.json({ error: "internal_error" }, { status: 500 });
  }
}