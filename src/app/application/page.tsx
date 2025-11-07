import { ApplicationForm } from "@/components/features/applications/ApplicationForm";

export const metadata = { title: "Enviar solicitação - ConnectSphere" };

export default function SolicitacaoPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Intenção de Participação</h1>
        <p className="text-sm text-zinc-500">
          Preencha o formulário abaixo para manifestar seu interesse em participar do grupo.
        </p>
      </header>
      <ApplicationForm />
    </div>
  );
}