import { ApplicationForm } from "@/components/features/applications/ApplicationForm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Enviar solicitação - ConnectSphere" };

export default async function ApplicationPage() {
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
        
        return
  }

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Intenção de Participação</h1>
        <p className="text-sm text-zinc-500">
          Preencha o formulário abaixo para manifestar seu interesse em
          participar do grupo.
        </p>
      </header>
      <ApplicationForm />
    </div>
  );
}
