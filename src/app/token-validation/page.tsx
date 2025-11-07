import { TokenValidationForm } from "@/components/features/invite/TokenValidationForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Validar token - ConnectSphere" };

export default async function TokenValidationPage() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  if (userId) {
    const user = await prisma.user.findUnique({ where: { id: String(userId) }, select: { role: true } });
    if (user?.role === "ADMIN" || user?.role === "MEMBER") redirect("/home");
        
        return
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Validar Token</h1>
        <p className="text-sm text-zinc-400">
          Informe o token recebido por email para continuar seu cadastro.
        </p>
      </header>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <TokenValidationForm />
      </div>
    </div>
  );
}