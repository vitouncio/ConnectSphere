import Link from "next/link";
import Image from "next/image";
import { LogoutButton } from "@/components/auth/logout";

type HeaderProps = {
  user?: { name?: string | null; role?: "ADMIN" | "MEMBER"};
};

export function Header({ user }: HeaderProps) {
  const role = user?.role;
  const homeHref = user ? "/home" : "/"; // se logado, vai para o lobby

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between p-3">
        <Link
          href={homeHref}
          className="flex items-center gap-2 font-semibold tracking-tight text-zinc-100"
        >
          <Image
            src="/globe.svg"
            alt="ConnectSphere"
            width={22}
            height={22}
            className="opacity-90"
            priority
          />
          <span>ConnectSphere</span>
        </Link>
        <nav className="flex items-center gap-3 text-sm">
          {!user && (
            <>
              <Link
                href="/auth/signin"
                className="rounded bg-emerald-600 px-3 py-1.5 text-white transition hover:bg-emerald-500"
              >
                Entrar
              </Link>
            </>
          )}

          {user && role === "MEMBER" && (
            <>
              <span className="hidden text-zinc-400 sm:inline">
                {user.name || "membro"}
              </span>

              <LogoutButton className="rounded bg-zinc-800 px-3 py-1.5 text-zinc-100 transition hover:bg-zinc-700" />
            </>
          )}

          {user && role === "ADMIN" && (
            <>
              <span className="hidden text-zinc-400 sm:inline">
                {user.name || "admin"}
              </span>

              <LogoutButton className="rounded bg-zinc-800 px-3 py-1.5 text-zinc-100 transition hover:bg-zinc-700" />
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
