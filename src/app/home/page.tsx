import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export const metadata = { title: "Lobby - ConnectSphere" };

export default async function HomeLobbyPage() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  let user: { name?: string | null; role?: "ADMIN" | "MEMBER" } | null = null;
  if (userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: String(userId) },
      select: { name: true, role: true },
    });
    user = dbUser ? { name: dbUser.name, role: dbUser.role as any } : null;
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Bem-vindo{user?.name ? `, ${user.name}` : ""}</h1>
        <p className="text-sm text-zinc-400">
          Este é seu lobby inicial. Use os atalhos abaixo para continuar.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {user?.role === "MEMBER" && (
          <Link
            href="/referrals"
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5 hover:bg-zinc-900/70"
          >
            <h2 className="font-medium">Indicações</h2>
            <p className="text-sm text-zinc-400">Veja e atualize suas indicações.</p>
          </Link>
        )}
        {user?.role === "ADMIN" && (
          <Link
            href="/admin/dashboard"
            className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-5 hover:bg-zinc-900/70"
          >
            <h2 className="font-medium">Dashboard Admin</h2>
            <p className="text-sm text-zinc-400">Gerencie solicitações de participação.</p>
          </Link>
        )}
      </div>
    </div>
  );
}