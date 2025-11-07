import { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);

  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (!userId) redirect(`/auth/signin?callbackUrl=/home`);

  const dbUser = await prisma.user.findUnique({
    where: { id: String(userId) },
    select: { role: true },
  });

  if (dbUser?.role !== "ADMIN") redirect("/");

  return <>{children}</>;
}