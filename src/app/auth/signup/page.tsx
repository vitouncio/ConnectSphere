import SignUpForm from "@/components/auth/forms/SignUpForm";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";

export default async function SignUpPage() {
  const userSession = await auth.api.getSession({ headers: await headers() }).catch(() => null);

  if (userSession) {
    const member = await prisma.member.findFirst({
      where: { userId: userSession.session.userId },
      select: { id: true },
    });
    if (member) {
      redirect("/home");
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
      <section className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 shadow">
        <h1 className="mb-2 text-2xl font-semibold">Criar conta</h1>
        <p className="mb-4 text-sm text-zinc-400">
          Preencha seus dados para acessar a plataforma.
        </p>
        <SignUpForm />
      </section>
    </div>
  );
}