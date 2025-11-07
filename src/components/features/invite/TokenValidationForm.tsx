"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export function TokenValidationForm() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);

    const res = await fetch(`/api/invite/complete?token=${encodeURIComponent(token)}`, {
      method: "GET",
      cache: "no-store",
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(
        data?.error === "expired_token"
          ? "Token expirado. Solicite um novo convite."
          : "Token inválido ou já utilizado."
      );
      setPending(false);
      return;
    }

    router.push(`/auth/signup?token=${encodeURIComponent(token)}`);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded border p-4">
      <div className="space-y-1">
        <Label>Token de Convite</Label>
        <Input
          value={token}
          onChange={(e) => setToken(e.target.value)}
          placeholder="Cole aqui seu token"
          required
        />
      </div>
      {error && <p className="text-sm text-red-400">{error}</p>}
      <Button type="submit" disabled={pending}>
        {pending ? "Validando..." : "Validar token"}
      </Button>
    </form>
  );
}