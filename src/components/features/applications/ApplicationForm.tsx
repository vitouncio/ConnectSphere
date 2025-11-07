"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export function ApplicationForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", company: "", message: "" });
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    const res = await fetch("/api/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data?.error || "Falha ao enviar");
      setPending(false);
      return;
    }
    router.push("/token-sent");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label>Nome</Label>
          <Input
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="Seu nome"
            required
          />
        </div>
        <div className="space-y-1">
          <Label>Email</Label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
            placeholder="seu@email.com"
            required
          />
        </div>
        <div className="space-y-1">
          <Label>Empresa</Label>
          <Input
            value={form.company}
            onChange={(e) => setForm((f) => ({ ...f, company: e.target.value }))}
            placeholder="Sua empresa (opcional)"
          />
        </div>
        <div className="space-y-1 sm:col-span-2">
          <Label>Por que você quer participar?</Label>
          <Input
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
            placeholder="Conte brevemente seu objetivo"
          />
        </div>
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" disabled={pending} variant="primary">
        {pending ? "Enviando..." : "Enviar intenção"}
      </Button>
    </form>
  );
}