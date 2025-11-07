import SignInForm from "@/components/auth/forms/SignInForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export default async function LoginPage() {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  const userId =
    (session as any)?.session?.userId || (session as any)?.user?.id || undefined;

  if (userId) {
    const user = await prisma.user.findUnique({
      where: { id: String(userId) },
      select: { role: true },
    });
    if (user?.role === "ADMIN" || user?.role === "MEMBER") redirect("/home");
    
    return
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
      <section className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 shadow">
        <h1 className="mb-2 text-2xl font-semibold">Entrar</h1>
        <p className="mb-4 text-sm text-zinc-400">
          Acesse sua conta para continuar.
        </p>
        <SignInForm />
      </section>
    </div>
  );
}