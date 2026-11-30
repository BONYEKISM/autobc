"use client";

import { FormEvent, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";

export function ContactForm() {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const response = await fetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          subject: "Demande via le formulaire de contact",
          inquiryType: "contact",
        }),
      });

      if (!response.ok) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error ?? "Votre demande n'a pas pu être envoyée.");
      }

      form.reset();
      setStatus("success");
      setMessage("Merci pour votre message. Notre équipe vous répondra rapidement.");
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "Une erreur est survenue. Veuillez réessayer.");
    }
  }

  const inputClass =
    "mt-2 h-12 w-full rounded-xl border border-border bg-background px-4 text-sm outline-none transition focus:border-foreground";

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border bg-surface p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="text-sm font-medium">
          Nom complet
          <input name="name" required minLength={2} maxLength={120} autoComplete="name" className={inputClass} placeholder="Votre nom" />
        </label>
        <label className="text-sm font-medium">
          Adresse e-mail
          <input name="email" type="email" required autoComplete="email" className={inputClass} placeholder="vous@exemple.fr" />
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Téléphone <span className="font-normal text-muted">(facultatif)</span>
          <input name="phone" type="tel" maxLength={40} autoComplete="tel" className={inputClass} placeholder="+33 6 00 00 00 00" />
        </label>
        <label className="text-sm font-medium sm:col-span-2">
          Votre message
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            className="mt-2 w-full resize-y rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none transition focus:border-foreground"
            placeholder="Décrivez votre projet ou le véhicule recherché..."
          />
        </label>
      </div>

      {message && (
        <p role={status === "error" ? "alert" : "status"} className={`mt-5 text-sm ${status === "error" ? "text-red-600" : "text-green-700"}`}>
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "loading"}
        className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-foreground px-6 text-sm font-semibold text-background transition-opacity hover:opacity-85 disabled:opacity-60 sm:w-auto"
      >
        {status === "loading" ? <LoaderCircle size={17} className="animate-spin" /> : <ArrowRight size={17} />}
        {status === "loading" ? "Envoi en cours..." : "Envoyer ma demande"}
      </button>
      <p className="mt-4 text-xs leading-5 text-muted">
        En envoyant ce formulaire, vous acceptez que nous utilisions vos coordonnées pour répondre à votre demande.
      </p>
    </form>
  );
}
