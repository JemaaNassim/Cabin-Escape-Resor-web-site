import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

const links = [
  { href: "/cabins", label: "Nos cabanes" },
  { href: "/about", label: "Notre histoire" },
  { href: "/chatbot", label: "Concierge IA" },
  { href: "/account", label: "Espace client" },
];

export default function SiteFooter() {
  return (
    <footer className="relative mt-24 border-t border-white/10 bg-primary-950/80">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl font-semibold text-primary-50">
            Cabin Escape <span className="text-accent-400">Resort</span>
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-primary-300">
            Un refuge familial au cœur de la Tunisie, entre montagnes et
            littoral. Des cabanes chaleureuses, des expériences en pleine nature
            et un service attentionné depuis 2020.
          </p>
          <div className="mt-6 flex flex-wrap gap-3 text-xs text-primary-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
              <MapPin className="h-3.5 w-3.5 text-accent-400" />
              Tunisie
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
              <Mail className="h-3.5 w-3.5 text-accent-400" />
              contact@cabinescape.tn
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
              <Phone className="h-3.5 w-3.5 text-accent-400" />
              +216 00 000 000
            </span>
          </div>
        </div>

        <div>
          <p className="section-label">Explorer</p>
          <ul className="mt-5 space-y-3 text-sm">
            {links.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-primary-300 transition-colors hover:text-accent-300"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="section-label">Informations</p>
          <ul className="mt-5 space-y-3 text-sm text-primary-300">
            <li>Arrivée dès 15h00 · Départ avant 11h00</li>
            <li>Petit-déjeuner, baby-sitting et transfert VIP</li>
            <li>Paiement sécurisé en ligne</li>
            <li>Confirmation par e-mail</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-primary-500 sm:flex-row lg:px-8">
          <p>
            © {new Date().getFullYear()} Cabin Escape Resort. Tous droits
            réservés.
          </p>
          <p>Conçu avec soin pour des séjours inoubliables.</p>
        </div>
      </div>
    </footer>
  );
}
