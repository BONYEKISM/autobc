import type { Metadata } from "next";
import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { ContactForm } from "@/components/contact/contact-form";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const address = "AUTO BC, 32 Avenue Lebon, 93370 Montfermeil, France";
const mapUrl = `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(address)}`;

export const metadata: Metadata = {
  title: "Contact",
  description: "Contactez AutoBC à Montfermeil pour votre projet automobile ou d'export.",
};

export default function ContactPage() {
  return (
    <>
      <SiteHeader />
      <main className="min-h-screen bg-background">
        <section className="relative overflow-hidden bg-hero px-5 pb-16 pt-32 text-white sm:px-8 sm:pb-20 sm:pt-40">
          <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full border-[40px] border-white/5" />
          <div className="relative mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-accent">Parlons de votre projet</p>
            <h1 className="mt-5 max-w-3xl text-5xl font-semibold leading-[1.02] tracking-[-0.045em] sm:text-7xl">
              Votre prochaine voiture, où que vous soyez.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
              Notre équipe vous accompagne dans votre recherche, votre achat et vos démarches d&apos;export.
            </p>
          </div>
        </section>

        <section className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 sm:py-20 lg:grid-cols-[minmax(0,1.05fr)_minmax(360px,.95fr)]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Contact direct</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Comment pouvons-nous vous aider ?</h2>
            <p className="mt-4 max-w-xl leading-7 text-muted">
              Laissez-nous quelques détails et un conseiller AutoBC reviendra vers vous dans les meilleurs délais.
            </p>
            <div className="mt-8">
              <ContactForm />
            </div>
          </div>

          <aside className="flex flex-col gap-4">
            <div className="rounded-3xl bg-hero p-6 text-white sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">AUTO BC</p>
              <h2 className="mt-3 text-2xl font-semibold">À votre écoute</h2>
              <div className="mt-7 space-y-5">
                <a href="tel:+33605643424" className="flex items-start gap-4 text-sm transition-opacity hover:opacity-70">
                  <Phone className="mt-0.5 shrink-0 text-accent" size={18} />
                  <span><span className="block text-white/50">Téléphone</span><span className="mt-1 block font-medium">+33 6 05 64 34 24</span></span>
                </a>
                <a href="mailto:eric@autobc.com" className="flex items-start gap-4 text-sm transition-opacity hover:opacity-70">
                  <Mail className="mt-0.5 shrink-0 text-accent" size={18} />
                  <span><span className="block text-white/50">E-mail</span><span className="mt-1 block font-medium">eric@autobc.com</span></span>
                </a>
                <a href="mailto:ericachumbah@gmail.com" className="flex items-start gap-4 text-sm transition-opacity hover:opacity-70">
                  <Mail className="mt-0.5 shrink-0 text-accent" size={18} />
                  <span><span className="block text-white/50">E-mail</span><span className="mt-1 block font-medium">ericachumbah@gmail.com</span></span>
                </a>
                <div className="flex items-start gap-4 text-sm">
                  <MapPin className="mt-0.5 shrink-0 text-accent" size={18} />
                  <span><span className="block text-white/50">Adresse</span><span className="mt-1 block font-medium leading-6">32 Avenue Lebon<br />93370 Montfermeil, France</span></span>
                </div>
                <div className="flex items-start gap-4 text-sm">
                  <Clock3 className="mt-0.5 shrink-0 text-accent" size={18} />
                  <span><span className="block text-white/50">Accueil</span><span className="mt-1 block font-medium">Sur rendez-vous</span></span>
                </div>
              </div>
            </div>

            <div className="group relative min-h-[320px] flex-1 overflow-hidden rounded-3xl border border-border bg-[#e8e8e3]">
              <iframe
                title="Carte pour rejoindre AutoBC à Montfermeil"
                src={mapUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="absolute inset-0 h-full min-h-[320px] w-full border-0 grayscale transition duration-500 group-hover:grayscale-0"
                allowFullScreen
              />
              <a
                href={directionsUrl}
                target="_blank"
                rel="noreferrer"
                className="absolute bottom-4 right-4 inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-foreground shadow-lg"
              >
                Itinéraire <ArrowUpRight size={16} />
              </a>
            </div>
          </aside>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
