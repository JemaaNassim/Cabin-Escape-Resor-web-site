import ChatConversation from "../_components/chat/ChatConversation";
import Link from "next/link";
import {
  CalendarCheck,
  CreditCard,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

export const metadata = {
  title: "Concierge IA",
  description:
    "Mira, votre concierge IA : disponibilités, tarifs, services et gestion des réservations du Cabin Escape Resort, 24h/24.",
};

const capabilities = [
  {
    icon: MessageSquareText,
    title: "Réponses instantanées",
    text: "Tarifs, services, règles de séjour et conseils, en français ou en anglais.",
  },
  {
    icon: CalendarCheck,
    title: "Disponibilités en direct",
    text: "Vérification des dates réelles et proposition d’alternatives.",
  },
  {
    icon: Users,
    title: "Réservations",
    text: "Création, modification ou annulation d’un séjour après confirmation.",
  },
  {
    icon: ShieldCheck,
    title: "Paiement sécurisé à part",
    text: "Le règlement se fait uniquement sur la page Stripe de votre espace client.",
  },
];

export default function Page() {
  return (
    <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
      <div className="lg:sticky lg:top-24">
        <p className="section-label">
          <Sparkles className="h-3.5 w-3.5" />
          Concierge IA
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-primary-50 sm:text-5xl">
          Bonjour, je suis <span className="text-gradient">Mira</span>
        </h1>
        <p className="mt-5 text-sm leading-relaxed text-primary-300 sm:text-base">
          Votre concierge disponible 24h/24. Je connais les cabanes, les tarifs,
          les services et je peux gérer vos réservations — tout sauf le
          paiement, qui reste sécurisé sur votre espace client.
        </p>

        <div className="mt-8 space-y-4">
          {capabilities.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex gap-3">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
                <Icon className="h-4 w-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-primary-100">
                  {title}
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-primary-400">
                  {text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
          <CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-accent-400" />
          <p className="text-xs leading-relaxed text-primary-300">
            Aucune carte bancaire n’est demandée dans le chat. Le paiement
            s’effectue via le bouton « Payer » de{" "}
            <Link
              href="/account/reservations"
              className="font-semibold text-accent-300 underline decoration-accent-500/40 underline-offset-2"
            >
              Mes réservations
            </Link>
            .
          </p>
        </div>

        <Link href="/cabins" className="btn-outline mt-6">
          Voir les cabanes
        </Link>
      </div>

      <ChatConversation embedded />
    </div>
  );
}
