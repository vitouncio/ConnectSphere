import Link from "next/link";

export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">ConnectSphere</h1>
        <p className="text-zinc-400">
          Conectando profissionais para gerar negócios através de networking inteligente.
        </p>
        <div className="mt-4 flex items-center justify-center gap-3">
          <Link
            href="/application"
            className="rounded-md bg-emerald-600 px-4 py-2 text-white transition hover:bg-emerald-500"
          >
            Enviar solicitação
          </Link>
          <Link
            href="/token-validation"
            className="rounded-md border border-emerald-700 px-4 py-2 text-emerald-300 transition hover:bg-emerald-900/20"
          >
            Validar token
          </Link>
        </div>
      </section>

      <section className="text-center">
        <h2 className="text-xl font-semibold">Já sou membro</h2>
        <p className="text-sm text-zinc-400">
          Acesse sua conta para visualizar seu painel e funcionalidades.
        </p>
        <div className="mt-3">
          <Link href="/auth/signin" className="text-emerald-400 hover:underline">
            Ir para login
          </Link>
        </div>
      </section>
    </div>
  );
}