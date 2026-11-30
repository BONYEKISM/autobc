"use client";

import { FormEvent, useState } from "react";
import { LoaderCircle } from "lucide-react";

export function VehicleInquiryForm({
  vehicleId,
  vehicleName,
}: {
  vehicleId: string;
  vehicleName: string;
}) {
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    const response = await fetch("/api/inquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...data,
        vehicleId,
        subject: `Demande concernant ${vehicleName}`,
        inquiryType: "vehicle",
      }),
    });

    if (response.ok) {
      form.reset();
      setStatus("success");
    } else {
      setStatus("error");
    }
  }

  return (
    <form onSubmit={submit} className="mt-7 space-y-3 border-t border-border pt-6">
      <input name="name" required minLength={2} maxLength={120} placeholder="Votre nom" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
      <input name="email" type="email" required placeholder="Adresse e-mail" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
      <input name="phone" maxLength={40} placeholder="Téléphone / WhatsApp" className="h-11 w-full rounded-xl border border-border bg-background px-3 text-sm" />
      <textarea name="message" required minLength={10} maxLength={5000} rows={3} placeholder="Comment pouvons-nous vous aider ?" className="w-full resize-none rounded-xl border border-border bg-background px-3 py-3 text-sm" />
      {status === "success" && <p role="status" className="text-sm font-medium text-green-700">Votre demande a bien été envoyée.</p>}
      {status === "error" && <p role="alert" className="text-sm font-medium text-red-600">Votre demande n&apos;a pas pu être envoyée. Veuillez réessayer.</p>}
      <button disabled={status === "loading"} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-foreground text-sm font-semibold text-background disabled:opacity-60">
        {status === "loading" && <LoaderCircle size={17} className="animate-spin" />}
        Demander des informations
      </button>
    </form>
  );
}
