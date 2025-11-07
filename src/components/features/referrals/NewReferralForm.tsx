"use client";

import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

type MemberItem = { id: string; name: string | null; company: string | null };

export function NewReferralForm({
  onCreated,
  onCancel,
}: {
  onCreated: () => void;
  onCancel: () => void;
}) {
  const [query, setQuery] = useState("");
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [selected, setSelected] = useState<MemberItem | null>(null);

  const [contact, setContact] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const debouncedQuery = useMemo(() => query.trim(), [query]);
  useEffect(() => {
    let alive = true;
    async function run() {
      if (!debouncedQuery) {
        setMembers([]);
        return;
      }
      setLoadingMembers(true);
      const res = await fetch(`/api/members/search?q=${encodeURIComponent(debouncedQuery)}`).catch(() => null);
      if (!alive) return;
      if (res?.ok) {
        const data = await res.json();
        setMembers(data.items || []);
      }
      setLoadingMembers(false);
    }
    const t = setTimeout(run, 300);
    return () => {
      alive = false;
      clearTimeout(t);
    };
  }, [debouncedQuery]);

  async function createReferral() {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/referrals", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        toMemberId: selected?.id,
        contact,
        description,
      }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Falha ao criar indicação");
      setSaving(false);
      return;
    }
    onCreated();
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <Label>Membro Indicado</Label>
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          placeholder="Busque por nome ou empresa"
        />
        {loadingMembers && <p className="text-xs text-zinc-500">Buscando...</p>}
        {members.length > 0 && !selected && (
          <div className="mt-2 max-h-48 overflow-auto rounded-md border border-zinc-800 bg-zinc-900">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setSelected(m);
                  setQuery(`${m.name || "Sem nome"}${m.company ? ` • ${m.company}` : ""}`);
                }}
                className="block w-full cursor-pointer px-3 py-2 text-left text-sm hover:bg-zinc-800"
              >
                <span className="font-medium">{m.name || "Sem nome"}</span>
                {m.company && <span className="ml-1 text-zinc-400">• {m.company}</span>}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-1">
        <Label>Empresa/Contato Indicado</Label>
        <Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Ex.: Maria • ACME Ltda" />
      </div>

      <div className="space-y-1">
        <Label>Descrição da Oportunidade</Label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={4}
          className="w-full rounded-md border border-zinc-800 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-700 focus:ring-2 focus:ring-emerald-900/50"
          placeholder="Contexto da indicação, próximo passo, etc."
        />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <div className="flex justify-end gap-2">
        <Button variant="secondary" type="button" onClick={onCancel}>Cancelar</Button>
        <Button type="button" onClick={createReferral} disabled={saving || !selected || !contact || !description}>
          {saving ? "Criando..." : "Criar indicação"}
        </Button>
      </div>
    </div>
  );
}