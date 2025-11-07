"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/Button";

type Props = {
  redirectTo?: string;
  label?: string;
  className?: string;
};

export function LogoutButton({ redirectTo = "/", label = "Logout", className }: Props) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onClick() {
    setPending(true);
    try {
      await authClient.signOut();
      router.push(redirectTo);
      router.refresh();
    } finally {
      setPending(false);
    }
  }

  return (
    <Button onClick={onClick} disabled={pending} className={className}>
      {pending ? "Saindo..." : label}
    </Button>
  );
}