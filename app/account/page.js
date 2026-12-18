import Link from "next/link";
import Image from "next/image";
import { auth } from "../_lib/auth";
import { getBookings } from "../_lib/data-service";
import { format, isPast } from "date-fns";
import { fr } from "date-fns/locale";
import {
  ArrowRight,
  CalendarDays,
  Moon,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import CabinImage from "../_components/CabinImage";

export const metadata = {
  title: "Espace client",
};

const quickActions = [
  {
    href: "/account/reservations",
    icon: CalendarDays,
    title: "Mes réservations",
    text: "Consulter, modifier ou payer un séjour.",
  },
  {
    href: "/account/profile",
    icon: UserRound,
    title: "Mon profil",
    text: "Compléter vos informations de voyage.",
  },
  {
    href: "/cabins",
    icon: Moon,
    title: "Réserver un séjour",
    text: "Découvrir les cabanes disponibles.",
  },
  {
    href: "/chatbot",
    icon: Sparkles,
    title: "Concierge IA",
    text: "Une question ? Mira vous répond 24/7.",
  },
];

export default async function Page() {
  const session = await auth();
  const bookings = await getBookings(session.user.guestId);

  const firstName = session.user.name?.split(" ").at(0) || "voyageur";
  const upcoming = bookings
    .filter((booking) => !isPast(new Date(booking.endDate)))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));
  const nextStay = upcoming[0];
  const totalNights = bookings.reduce(
    (sum, booking) => sum + (booking.numNights || 0),
    0
  );
  const totalSpent = bookings.reduce(
    (sum, booking) => sum + (booking.totalPrice || 0),
    0
  );

  return (
    <div className="space-y-8">
      <div>
        <p className="section-label">
          <Sparkles className="h-3.5 w-3.5" />
          Espace client
        </p>
        <h2 className="mt-2 font-display text-3xl font-semibold text-primary-50 sm:text-4xl">
          Bonjour, {firstName}
        </h2>
        <p className="mt-2 text-sm text-primary-300">
          Retrouvez vos séjours, vos informations et toutes vos réservations.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: CalendarDays,
            value: upcoming.length,
            label: "séjour(s) à venir",
          },
          { icon: Moon, value: totalNights, label: "nuits réservées" },
          {
            icon: Wallet,
            value: `$${totalSpent}`,
            label: "total des séjours",
          },
        ].map(({ icon: Icon, value, label }) => (
          <div
            key={label}
            className="rounded-2xl border border-white/10 bg-primary-900/30 p-5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
              <Icon className="h-4 w-4" />
            </span>
            <p className="mt-3 font-display text-2xl font-semibold text-primary-50">
              {value}
            </p>
            <p className="text-xs text-primary-400">{label}</p>
          </div>
        ))}
      </div>

      {nextStay ? (
        <div className="overflow-hidden rounded-3xl border border-accent-500/20 bg-primary-900/30">
          <div className="flex flex-col sm:flex-row">
            <div className="relative h-40 w-full sm:h-auto sm:w-56 sm:shrink-0">
              <CabinImage
                src={nextStay.cabins?.image}
                alt={`Cabane ${nextStay.cabins?.name}`}
                sizes="(max-width: 640px) 100vw, 224px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary-950/60 to-transparent sm:bg-gradient-to-r" />
            </div>
            <div className="flex flex-1 flex-col justify-center p-6">
              <p className="text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-accent-400">
                Votre prochain séjour
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-primary-50">
                {nextStay.cabins?.name}
              </h3>
              <p className="mt-2 text-sm text-primary-300">
                Du{" "}
                {format(new Date(nextStay.startDate), "dd MMMM", {
                  locale: fr,
                })}{" "}
                au{" "}
                {format(new Date(nextStay.endDate), "dd MMMM yyyy", {
                  locale: fr,
                })}{" "}
                · {nextStay.numNights} nuits · {nextStay.numGuests} voyageur
                {nextStay.numGuests > 1 ? "s" : ""}
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <Link
                  href="/account/reservations"
                  className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-accent-300 transition-colors hover:text-accent-200"
                >
                  Gérer ce séjour
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <span className="text-sm text-primary-400">
                  Total : ${nextStay.totalPrice}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-3xl border border-white/10 bg-primary-900/30 p-8 text-center">
          <p className="font-display text-xl text-primary-100">
            Aucun séjour prévu pour le moment
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm text-primary-400">
            Offrez-vous une pause en pleine nature : nos cabanes vous attendent
            entre montagnes et littoral.
          </p>
          <Link href="/cabins" className="btn-gold mt-5">
            Découvrir les cabanes
          </Link>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {quickActions.map(({ href, icon: Icon, title, text }) => (
          <Link
            key={href}
            href={href}
            className="group flex items-start gap-4 rounded-2xl border border-white/10 bg-primary-900/20 p-5 transition-all hover:-translate-y-0.5 hover:border-accent-500/30"
          >
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
              <Icon className="h-5 w-5" />
            </span>
            <span className="flex-1">
              <span className="flex items-center justify-between gap-2 text-sm font-semibold text-primary-100">
                {title}
                <ArrowRight className="h-4 w-4 text-primary-500 transition-transform group-hover:translate-x-0.5 group-hover:text-accent-400" />
              </span>
              <span className="mt-1 block text-xs leading-relaxed text-primary-400">
                {text}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
