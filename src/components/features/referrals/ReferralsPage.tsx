"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { NewReferralForm } from "./NewReferralForm";

type Referral = {
  id: string;
  contact: string;
  description: string;
  status: "NEW" | "IN_CONTACT" | "CLOSED" | "REJECTED";
  createdAt?: string;
  toMember?: { name: string | null; company: string | null };
  fromMember?: { name: string | null; company: string | null };
};

const STATUS_LABEL: Record<Referral["status"], string> = {
  NEW: "Nova",
  IN_CONTACT: "Em Contato",
  CLOSED: "Fechada",
  REJECTED: "Recusada",
};

export default function ReferralsPage() {
  const [box, setBox] = useState<"sent" | "received">("sent");
  const [items, setItems] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function load() {
    setLoading(true);
    setError(null);
    const res = await fetch(`/api/referrals?box=${box}`, { cache: "no-store" }).catch(() => null);
    if (!res?.ok) {
      setError("Falha ao carregar indicações");
      setLoading(false);
      return;
    }
    const data = await res.json();
    setItems(data.referrals || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, [box]);

  async function updateStatus(id: string, status: Referral["status"]) {
    const res = await fetch("/api/referrals", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold">Minhas Indicações</h1>
          <div className="flex gap-2">
            <Button className={box === "sent" ? "" : "bg-zinc-800 hover:bg-zinc-700"} onClick={() => setBox("sent")}>
              Feitas
            </Button>
            <Button
              className={box === "received" ? "" : "bg-zinc-800 hover:bg-zinc-700"}
              onClick={() => setBox("received")}
            >
              Recebidas
            </Button>
          </div>
        </div>
        <Button onClick={() => setOpen(true)}>
          Nova Indicação
        </Button>
      </header>

      {loading && <p>Carregando...</p>}
      {error && <p className="text-red-400">{error}</p>}

      {!loading && !error && (
        <div className="space-y-3">
          {items.length === 0 && <p className="text-zinc-400">Nenhuma indicação.</p>}
          {items.map((ref) => {
            const peer = box === "sent" ? ref.toMember : ref.fromMember;
            const title = peer
              ? `${peer.name || "Sem nome"}${peer.company ? ` • ${peer.company}` : ""}`
              : ref.contact || "Contato não informado";

            return (
              <div key={ref.id} className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div className="space-y-1">
                    <p className="font-medium">{title}</p>
                    <p className="text-sm text-zinc-400">{ref.description || "-"}</p>
                  </div>
                  <Badge>{STATUS_LABEL[ref.status]}</Badge>
                </div>
                <div className="mt-3 max-w-xs">
                  <Select
                    value={ref.status}
                    onChange={(e) => updateStatus(ref.id, e.target.value as Referral["status"])}
                  >
                    <option value="NEW">Nova</option>
                    <option value="IN_CONTACT">Em Contato</option>
                    <option value="CLOSED">Fechada</option>
                    <option value="REJECTED">Recusada</option>
                  </Select>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Nova Indicação"
        footer={null}
      >
        <NewReferralForm
          onCreated={() => {
            setOpen(false);
            setBox("sent");
            load();
          }}
          onCancel={() => setOpen(false)}
        />
      </Modal>
    </div>
  );
}