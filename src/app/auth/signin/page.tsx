import SignInForm from "@/components/auth/forms/SignInForm";

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-64px)] items-center justify-center">
      <section className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-6 shadow">
        <h1 className="mb-2 text-2xl font-semibold">Entrar</h1>
        <p className="mb-4 text-sm text-zinc-400">
          Acesse sua conta para continuar.
        </p>
        <SignInForm />
      </section>
    </div>
  );
}