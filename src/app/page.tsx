import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Globe2, ShieldCheck, Wrench } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { VehicleCard } from "@/components/vehicles/vehicle-card";
import { getPublicVehicles, type PublicVehicle } from "@/lib/vehicles/public-vehicles";
import { Reveal } from "@/components/motion/reveal";
import { Suspense } from "react";
import { connection } from "next/server";
import { SiteFooter } from "@/components/layout/site-footer";

export const metadata = {
  title: "Véhicules premium pour l'export international",
  description: "Découvrez une sélection de véhicules premium et un accompagnement professionnel à l'export.",
};

export default function Home() {
  return <HomeContent />;
}

function HomeContent() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="relative flex min-h-170 items-end overflow-hidden bg-hero px-5 pb-16 text-white sm:min-h-190 sm:px-8 sm:pb-20">
          <div className="absolute inset-y-0 right-0 w-full opacity-55 sm:w-[58%] sm:opacity-100">
            <Image
              src="https://res.cloudinary.com/vjv0lh5b/image/upload/v1796013751/Blue_Car_Transporter_on_Wet_Autumn_Street.png"
              alt="Camion transportant des véhicules sur une route d'automne"
              fill
              priority
              sizes="(max-width: 640px) 100vw, 58vw"
              className="object-cover object-[58%_center]"
            />
          </div>
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(16,17,16,0.18)_0%,rgba(16,17,16,0.15)_38%,rgba(16,17,16,0.92)_100%),linear-gradient(90deg,rgba(16,17,16,0.98)_0%,rgba(16,17,16,0.72)_48%,rgba(16,17,16,0.08)_100%)] sm:bg-[linear-gradient(90deg,rgba(16,17,16,1)_0%,rgba(16,17,16,0.82)_38%,rgba(16,17,16,0.18)_72%,rgba(16,17,16,0.04)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_78%_24%,rgba(200,255,46,0.18),transparent_18%),radial-gradient(circle_at_70%_70%,rgba(255,255,255,0.09),transparent_28%)]" />
          <div className="absolute bottom-[-22%] right-[-12%] h-[48vw] max-h-155 w-[70vw] max-w-225 rotate-[-8deg] rounded-[50%] border-36 border-white/5.5" />
          <div className="relative mx-auto w-full max-w-7xl">
            <p className="mb-6 text-xs font-semibold uppercase tracking-[0.32em] text-accent">Véhicules sélectionnés · Export international</p>
            <h1 className="max-w-4xl text-5xl font-semibold leading-[0.95] tracking-[-0.055em] sm:text-7xl lg:text-[92px]">
              Trouvez la voiture<br />faite pour vous.
            </h1>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link href="/inventory" className="flex h-14 items-center justify-center gap-3 rounded-full bg-accent px-7 text-sm font-semibold text-accent-foreground">
                Voir les véhicules <ArrowRight size={17} />
              </Link>
              <Link href="/contact" className="flex h-14 items-center justify-center rounded-full border border-white/25 px-7 text-sm font-semibold">
                Parler à un conseiller
              </Link>
            </div>
          </div>
        </section>

        <Suspense fallback={<FeaturedVehiclesFallback />}>
          <FeaturedVehicles />
        </Suspense>

        <section id="services" className="bg-hero px-5 py-20 text-white sm:px-8 sm:py-28">
          <div className="mx-auto max-w-7xl">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-accent">Pourquoi AutoBC</p>
            <h2 className="mt-4 max-w-2xl text-4xl font-semibold tracking-tight sm:text-5xl">Une marque de confiance et de qualité.</h2>
            <div className="mt-12 grid gap-px overflow-hidden rounded-3xl bg-white/10 md:grid-cols-3">
              {[
                { icon: ShieldCheck, title: "Véhicules vérifiés", text: "Spécifications claires, état détaillé et tarifs transparents." },
                { icon: Globe2, title: "Export international", text: "Accompagnement pour les documents, le transport et les formalités." },
                { icon: Wrench, title: "Conseil dédié", text: "Un interlocuteur expert de votre demande jusqu'à la livraison." },
              ].map(({ icon: Icon, title, text }) => (
                <article key={title} className="bg-hero p-7 sm:p-9">
                  <Icon className="text-accent" size={28} />
                  <h3 className="mt-8 text-xl font-semibold">{title}</h3>
                  <p className="mt-3 text-sm leading-6 text-white/60">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="px-5 py-20 sm:px-8 sm:py-28">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 rounded-4xl bg-accent p-8 text-accent-foreground sm:p-12 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em]">Démarrer une conversation</p>
              <h2 className="mt-4 max-w-xl text-4xl font-semibold tracking-tight sm:text-5xl">Vous recherchez un véhicule précis ?</h2>
            </div>
            <Link href="/contact" className="flex h-14 shrink-0 items-center gap-3 rounded-full bg-foreground px-7 text-sm font-semibold text-background">
              Contacter notre équipe <ArrowRight size={17} />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

async function FeaturedVehicles() {
  await connection();
  let vehicles: PublicVehicle[] = [];
  let loadError = false;
  try {
    ({ vehicles } = await getPublicVehicles({ limit: 6 }));
  } catch (error) {
    console.error("Failed to load featured vehicles", error);
    loadError = true;
  }

  return (
    <section id="inventory" className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Disponibles maintenant</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Véhicules à la une</h2>
        </div>
        <Link href="/inventory" className="hidden items-center gap-2 text-sm font-semibold sm:flex">
          Tous les véhicules <ArrowRight size={16} />
        </Link>
      </div>
      {loadError ? (
        <div role="alert" className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <p className="font-semibold">Les véhicules sont temporairement indisponibles.</p>
        </div>
      ) : vehicles.length ? (
        <Reveal>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {vehicles.map((vehicle) => <VehicleCard key={vehicle._id} vehicle={vehicle} />)}
          </div>
        </Reveal>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-surface px-6 py-16 text-center">
          <p className="font-semibold">Aucun véhicule publié pour le moment</p>
          <p className="mt-2 text-sm text-muted">Les nouveaux véhicules apparaîtront ici après publication.</p>
        </div>
      )}
    </section>
  );
}

function FeaturedVehiclesFallback() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28" aria-busy="true">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted">Disponibles maintenant</p>
        <h2 className="mt-3 text-4xl font-semibold tracking-tight sm:text-5xl">Véhicules à la une</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="aspect-[16/10] animate-pulse rounded-3xl bg-surface" />
        ))}
      </div>
    </section>
  );
}
