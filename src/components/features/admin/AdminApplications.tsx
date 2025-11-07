"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";

type Application = {
  id: string;
  name: string | null;
  email: string;
  company: string | null;
  message: string | null;
  status: "PENDING" | "ACCEPTED" | "REJECTED";
};

export default function AdminApplications() {
  const [items, setItems] = useState<Application[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    setInfo(null);
    try {
      const res = await fetch("/api/admin/applications", { cache: "no-store" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Falha ao carregar solicitações");
      }
      const data = await res.json();
      setItems(data.items || []);
    } catch (e: any) {
      setError(e?.message || "Erro inesperado");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function decide(id: string, action: "accept" | "reject") {
    setPendingId(id);
    setError(null);
    setInfo(null);
    try {
      setItems((prev) =>
        prev.map((it) =>
          it.id === id ? { ...it, status: action === "accept" ? "ACCEPTED" : "REJECTED" } : it
        )
      );

      const res = await fetch(`/api/admin/applications/${id}/decision`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });

      if (!res.ok) {
        await load();
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || "Falha ao aplicar decisão");
      }

      setInfo(action === "accept" ? "Solicitação aprovada." : "Solicitação recusada.");
      await load();
    } catch (e: any) {
      setError(e?.message || "Erro inesperado");
    } finally {
      setPendingId(null);
    }
  }

  if (loading && items.length === 0) return <p>Carregando...</p>;

  return (
    <div className="space-y-4">
      {info && <div className="rounded border border-emerald-800 bg-emerald-950/40 p-3 text-sm text-emerald-300">{info}</div>}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-zinc-800">
        <table className="min-w-full text-sm">
          <thead className="bg-zinc-900/60 text-left text-zinc-300">
            <tr>
              <th className="p-3 font-medium">Nome</th>
              <th className="p-3 font-medium">Email</th>
              <th className="p-3 font-medium">Empresa</th>
              <th className="p-3 font-medium">Mensagem</th>
              <th className="p-3 font-medium">Status</th>
              <th className="p-3 font-medium">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800">
            {items.map((it) => {
              const isPending = it.status === "PENDING";
              const isBusy = pendingId === it.id;

              return (
                <tr key={it.id} className="bg-zinc-900/40 hover:bg-zinc-900/70">
                  <td className="p-3">{it.name || "-"}</td>
                  <td className="p-3">{it.email}</td>
                  <td className="p-3">{it.company || "-"}</td>
                  <td className="max-w-[360px] truncate p-3 text-zinc-400" title={it.message || ""}>
                    {it.message || "-"}
                  </td>
                  <td className="p-3">
                    {it.status === "PENDING" && <Badge variant="warning">Pendente</Badge>}
                    {it.status === "ACCEPTED" && <Badge variant="success">Aprovada</Badge>}
                    {it.status === "REJECTED" && <Badge>Recusada</Badge>}
                  </td>
                  <td className="p-3">
                    {isPending ? (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() => decide(it.id, "accept")}
                          disabled={isBusy}
                        >
                          {isBusy ? "Aplicando..." : "Aprovar"}
                        </Button>
                        <Button
                          onClick={() => decide(it.id, "reject")}
                          variant="secondary"
                          disabled={isBusy}
                        >
                          {isBusy ? "Aplicando..." : "Recusar"}
                        </Button>
                      </div>
                    ) : (
                      <div className="flex">
                        {it.status === "ACCEPTED" && (
                          <div className="flex justify-center w-full">
                            <Badge variant="success">Aprovada</Badge>
                          </div>
                        )}
                        {it.status === "REJECTED" && (
                          <div className="flex justify-center w-full">
                            <Badge>Recusada</Badge>
                          </div>
                        )}
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {items.length === 0 && (
              <tr>
                <td className="p-4 text-zinc-400" colSpan={6}>
                  Nenhuma solicitação.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}