import ReservationList from "@/app/_components/ReservationList";
import { auth } from "@/app/_lib/auth";
import { getBookings } from "@/app/_lib/data-service";
import Link from "next/link";
import { CalendarDays } from "lucide-react";

export const metadata = {
  title: "Mes réservations",
};

export default async function Page() {
  const session = await auth();
  const bookings = await getBookings(session.user.guestId);

  return (
    <div>
      <div className="mb-7">
        <h2 className="font-display text-2xl font-semibold text-primary-50 sm:text-3xl">
          Mes réservations
        </h2>
        <p className="mt-2 text-sm text-primary-300">
          Retrouvez vos séjours passés et à venir. Vous pouvez modifier ou
          régler une réservation à venir.
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="rounded-3xl border border-white/10 bg-primary-900/30 px-6 py-12 text-center">
          <CalendarDays className="mx-auto h-8 w-8 text-accent-400" />
          <p className="mt-4 font-display text-xl text-primary-100">
            Aucune réservation pour le moment
          </p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-primary-400">
            Découvrez nos cabanes et choisissez votre prochaine escapade en
            pleine nature.
          </p>
          <Link href="/cabins" className="btn-gold mt-6">
            Découvrir les cabanes
          </Link>
        </div>
      ) : (
        <ReservationList bookings={bookings} />
      )}
    </div>
  );
}
