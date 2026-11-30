"use client";

import { signIn } from "next-auth/react";
import { FormEvent, useState } from "react";
import { LoaderCircle, LockKeyhole } from "lucide-react";

export default function LoginPage() {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");

    const form = new FormData(event.currentTarget);
    const result = await signIn("credentials", {
      email: String(form.get("email")),
      password: String(form.get("password")),
      redirect: false,
      callbackUrl: "/admin",
    });

    setLoading(false);
    if (result?.error) {
      setError("L'adresse e-mail ou le mot de passe est incorrect.");
      return;
    }
    window.location.assign(result?.url ?? "/admin");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-hero px-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-[1.75rem] bg-surface p-7 shadow-2xl sm:p-9"
      >
        <div className="mb-8 flex h-11 w-11 items-center justify-center rounded-full bg-accent text-accent-foreground">
          <LockKeyhole size={19} />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Portail sécurisé</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Administration</h1>

        <label className="mt-8 block text-sm font-medium">
          Adresse e-mail
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-2 h-12 w-full rounded-xl border border-border bg-background px-4 outline-none"
          />
        </label>
        <label className="mt-5 block text-sm font-medium">
          Mot de passe
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="current-password"
            className="mt-2 h-12 w-full rounded-xl border border-border bg-background px-4 outline-none"
          />
        </label>
        {error && (
          <p role="alert" className="mt-4 text-sm font-medium text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background disabled:opacity-60"
        >
          {loading && <LoaderCircle className="animate-spin" size={17} />}
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </main>
  );
}
