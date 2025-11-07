import Link from "next/link";

export default function AplicacaoEnviadaPage() {
  return (
    <div className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
      <h1 className="text-2xl font-semibold">Obrigado pela sua intenção!</h1>
      <p className="text-zinc-400">
        Recebemos seus dados. Nossa equipe irá analisar e, caso aprovado, você receberá um token de convite para concluir seu cadastro.
      </p>
      <div className="flex gap-3">
        <Link href="/" className="rounded-md border border-zinc-800 px-4 py-2 text-zinc-200 hover:bg-zinc-900">
          Voltar à página inicial
        </Link>
        <Link
          href="/token-validation"
          className="rounded-md bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-500"
        >
          Validar token
        </Link>
      </div>
    </div>
  );
}