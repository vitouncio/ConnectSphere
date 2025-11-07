"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";

export default function SignUpForm() {
  const router = useRouter();
  const search = useSearchParams();
  const inviteToken = search.get("token") || undefined;

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function preload() {
      if (!inviteToken) return;
      const res = await fetch(
        `/api/invite/complete?token=${encodeURIComponent(inviteToken)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );
      if (!res.ok) return;
      const data = await res.json().catch(() => null);
      const app = data?.invite?.application;
      if (app) {
        if (app.name) setName(app.name);
        if (app.email) setEmail(app.email);
        if (app.company) setCompany(app.company);
        if (app.phone) setPhone(app.phone);
      }
    }
    preload();
  }, [inviteToken]);

  async function linkMember() {
    await fetch("/api/members/link-self", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ company, name, phone }),
    }).catch(() => {});
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    setError(null);
    try {
      if (password !== passwordConfirm) {
        setError("As senhas não conferem.");
        setPending(false);
        return;
      }

      const signUpRes = await authClient.signUp.email({
        name,
        email,
        password,
      });
      if (signUpRes.error) {
        setError(signUpRes.error.message || "Falha ao cadastrar");
        setPending(false);
        return;
      }

      const signInRes = await authClient.signIn.email({ email, password });
      if (signInRes.error) {
        router.push("/auth/signin");
        return;
      }

      await linkMember();

      router.push("/home");
      router.refresh();
    } catch {
      setError("Erro inesperado");
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <div className="space-y-1">
        <Label>Nome</Label>
        <Input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Seu nome"
          required
        />
      </div>

      <div className="space-y-1">
        <Label>Empresa (opcional)</Label>
        <Input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="Nome da empresa"
        />
      </div>

      <div className="space-y-1">
        <Label>Telefone (opcional)</Label>
        <Input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="(00) 00000-0000"
        />
      </div>

      <div className="space-y-1">
        <Label>Email</Label>
        <Input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="seu@email.com"
          required
        />
      </div>

      <div className="space-y-1">
        <Label>Senha</Label>
        <Input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Crie uma senha"
          required
        />
      </div>

      <div className="space-y-1">
        <Label>Confirme a senha</Label>
        <Input
          type="password"
          value={passwordConfirm}
          onChange={(e) => setPasswordConfirm(e.target.value)}
          placeholder="Repita a senha"
          required
        />
      </div>

      {inviteToken && (
        <p className="text-xs text-emerald-600">
          Convite detectado. Preenchemos seus dados com base na sua solicitação.
        </p>
      )}
      {error && <p className="text-sm text-red-400">{error}</p>}

      <Button type="submit" disabled={pending}>
        {pending ? "Cadastrando..." : "Criar conta"}
      </Button>
    </form>
  );
}