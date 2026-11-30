"use client";

import { useEffect, useState } from "react";

type Inquiry = { _id: string; name: string; email: string; subject: string; message: string; status: string; vehicle?: { brand: string; model: string } };

export function InquiryManager() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const response = await fetch("/api/admin/inquiries");
    if (response.ok) setInquiries((await response.json()).inquiries ?? []);
    setLoading(false);
  }

  useEffect(() => {
    let active = true;
    fetch("/api/admin/inquiries")
      .then((response) => response.ok ? response.json() : { inquiries: [] })
      .then((data) => {
        if (active) setInquiries(data.inquiries ?? []);
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  async function updateStatus(id: string, status: string) {
    await fetch(`/api/admin/inquiries/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    await load();
  }

  return (
    <div className="mt-8 grid gap-4">
      {loading ? <p className="text-sm text-muted">Chargement des demandes...</p> : inquiries.length ? inquiries.map((inquiry) => (
        <article key={inquiry._id} className="rounded-[1.25rem] border border-border bg-surface p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row">
            <div><p className="font-semibold">{inquiry.name}</p><p className="mt-1 text-sm text-muted">{inquiry.email}</p></div>
            <select value={inquiry.status} onChange={(event) => updateStatus(inquiry._id, event.target.value)} className="h-10 rounded-xl border border-border bg-background px-3 text-sm">
              {[
                ["new","Nouvelle"],["contacted","Contactée"],["qualified","Qualifiée"],["closed","Clôturée"],["spam","Indésirable"],
              ].map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <p className="mt-5 text-sm font-medium">{inquiry.subject}</p>
          {inquiry.vehicle && <p className="mt-1 text-xs text-muted">{inquiry.vehicle.brand} {inquiry.vehicle.model}</p>}
          <p className="mt-3 whitespace-pre-line text-sm leading-6 text-muted">{inquiry.message}</p>
        </article>
      )) : <p className="rounded-[1.25rem] border border-border bg-surface p-8 text-sm text-muted">Aucune demande trouvée.</p>}
    </div>
  );
}
