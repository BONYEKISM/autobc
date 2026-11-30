import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const navigation = [
  { href: "/", label: "Accueil" },
  { href: "/#services", label: "À propos" },
  { href: "/inventory", label: "Nos véhicules" },
  { href: "/contact", label: "Contactez-nous" },
];

const information = [
  { href: "/mentions-legales", label: "Mentions légales" },
  { href: "/politique-de-confidentialite", label: "Politique de confidentialité" },
  { href: "/cgv", label: "CGV" },
  { href: "/gestion-des-cookies", label: "Gestion des cookies" },
];

export function SiteFooter() {
  return (
    <footer className="bg-hero text-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8 sm:pt-16">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_1.2fr]">
          <div className="max-w-sm">
            <Link href="/" className="text-xl font-semibold tracking-[0.16em]">
              AUTO<span className="text-accent"> BC</span>
            </Link>
            <p className="mt-5 text-sm leading-6 text-white/60">
              Votre partenaire automobile pour trouver le véhicule qui vous correspond.
            </p>
            <a
              href="https://portfolio-2026-nine-weld.vercel.app/"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-1.5 text-xs text-white/45 transition-colors hover:text-accent"
            >
              Contact développeur <ArrowUpRight size={13} />
            </a>
          </div>

          <nav aria-label="Navigation de pied de page">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Navigation</h2>
            <ul className="mt-5 space-y-3">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="text-sm text-white/75 transition-colors hover:text-accent">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="grid gap-10 sm:grid-cols-2">
            <nav aria-label="Informations légales">
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Informations</h2>
              <ul className="mt-5 space-y-3">
                {information.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="text-sm text-white/75 transition-colors hover:text-accent">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <a
                    href="https://www.pappers.fr/entreprise/auto-bc-938012374"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-sm text-white/75 transition-colors hover:text-accent"
                  >
                    Fiche entreprise <ArrowUpRight size={13} />
                  </a>
                </li>
              </ul>
            </nav>

            <div>
              <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Réseaux sociaux</h2>
              <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <a
                  href="https://www.facebook.com/profile.php?id=61596993184506"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/75 transition-colors hover:text-accent"
                >
                  Facebook
                </a>
                <a
                  href="https://www.instagram.com/autobc2026/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-white/75 transition-colors hover:text-accent"
                >
                  Instagram
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-white/40 sm:flex-row sm:items-center sm:justify-between">
          <p>© 2026 AUTO BC. Tous droits réservés.</p>
          <p>Automobile · Conseil · Export</p>
        </div>
      </div>
    </footer>
  );
}
