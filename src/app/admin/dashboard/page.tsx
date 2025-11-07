import AdminApplications from "@/components/features/admin/AdminApplications";

export const metadata = { title: "Admin - Solicitações" };

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold">Solicitações de Participação</h1>
        <p className="text-sm text-zinc-500">
          Aprove ou recuse as intenções submetidas pelos candidatos.
        </p>
      </header>
      <AdminApplications />
    </div>
  );
}