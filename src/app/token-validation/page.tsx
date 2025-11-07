import { TokenValidationForm } from "@/components/features/invite/TokenValidationForm";

export const metadata = { title: "Validar token - ConnectSphere" };

export default function ValidarTokenPage() {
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