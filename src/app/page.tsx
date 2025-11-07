import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function HomePage() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: String(userId) },
      select: { role: true },
    });
    if (user?.role === "ADMIN" || user?.role === "MEMBER") redirect("/home");
    return;
  }

  // Conteúdo público (visitante não logado)
  return (
    <main className="mx-auto max-w-3xl px-4 py-16">
      <h1 className="mb-4 text-3xl font-semibold">ConnectSphere</h1>
      <p className="text-zinc-400">
        Plataforma de gestão para grupos de networking. Faça sua solicitação de
        participação para começar.
      </p>

      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href="/application"
          className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500"
        >
          Enviar solicitação
        </Link>
        <Link
          href="/token-validation"
          className="rounded-md border border-zinc-700 px-4 py-2 text-zinc-100 hover:bg-zinc-800"
        >
          Validar token
        </Link>
      </div>
    </main>
  );
}
