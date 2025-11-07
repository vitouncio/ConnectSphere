import "./globals.css";
import { ReactNode } from "react";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { Header } from "@/components/Header";
import { prisma } from "@/lib/prisma";
import { Poppins } from "next/font/google";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-poppins",
});

export default async function RootLayout({ children }: { children: ReactNode }) {
  const h = await headers();
  const session = await auth.api.getSession({ headers: h }).catch(() => null);
  const userId =
    (session as any)?.session?.userId ||
    (session as any)?.user?.id ||
    undefined;

  let user:
    | {
        name?: string | null;
        role?: "ADMIN" | "MEMBER";
      }
    | undefined;

  if (userId) {
    const dbUser = await prisma.user.findUnique({
      where: { id: String(userId) },
      select: { name: true, role: true },
    });
    if (dbUser) {
      user = { name: dbUser.name, role: dbUser.role as any };
    }
  }

  return (
    <html lang="pt-br" className={poppins.variable}>
      <body className="min-h-screen bg-zinc-950 text-zinc-100 antialiased">
        <div className="fixed inset-0 -z-10 bg-gradient-to-b from-zinc-900/60 via-zinc-950 to-black" />
        <Header user={user} />
        <main className="mx-auto max-w-5xl p-4">{children}</main>
        <footer className="mx-auto mt-10 max-w-5xl border-t border-zinc-800 p-4 text-xs text-zinc-500">
          © {new Date().getFullYear()} ConnectSphere
        </footer>
      </body>
    </html>
  );
}