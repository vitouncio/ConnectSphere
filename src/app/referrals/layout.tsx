import { ReactNode } from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function ReferralsLayout({ children }: { children: ReactNode }) {
  const h = headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);

  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (!userId) {
    redirect("/auth/signin?callbackUrl=/home");
  }

  const user = await prisma.user.findUnique({
    where: { id: String(userId) },
    select: { role: true },
  });

  if (user?.role === "ADMIN") {
    redirect("/home");
  }

  return <>{children}</>;
}