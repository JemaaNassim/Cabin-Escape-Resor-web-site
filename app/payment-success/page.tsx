import Link from "next/link";
import { BadgeCheck } from "lucide-react";
import { confirmBookingPayment } from "@/app/_lib/payment-service";
import { auth } from "@/app/_lib/auth";

export const dynamic = "force-dynamic";

export default async function PaymentSuccess({
  searchParams,
}: {
  searchParams: { payment_intent?: string; redirect_status?: string };
}) {
  const paymentIntentId =
    typeof searchParams?.payment_intent === "string"
      ? searchParams.payment_intent
      : null;

  let booking = null;
  if (paymentIntentId) {
    const confirmed = await confirmBookingPayment(paymentIntentId);
    if (confirmed) {
      const session = await auth().catch(() => null);
      const guestId = (session?.user as { guestId?: number | string } | undefined)
        ?.guestId;
      if (guestId && guestId === confirmed.guestId) {
        booking = confirmed;
      }
    }
  }

  const confirmed = Boolean(booking?.isPaid);

  return (
    <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-emerald-500/20 bg-emerald-500/5 px-6 py-14 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
        <BadgeCheck className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold text-primary-50">
        {confirmed ? "Paiement confirmé" : "Paiement en cours de confirmation"}
      </h1>
      <p className="mt-2 text-sm text-primary-300">
        {confirmed
          ? "Merci pour votre confiance. Votre réservation est enregistrée comme payée."
          : "Si vous venez de régler, la confirmation peut prendre quelques instants. Retrouvez le statut dans vos réservations."}
      </p>

      {confirmed && booking && (
        <div className="mt-6 rounded-2xl border border-white/10 bg-primary-950/60 px-6 py-5">
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-primary-500">
            Montant réglé · Réservation #{booking.id}
          </p>
          <p className="mt-1 font-display text-3xl font-semibold text-accent-300">
            ${booking.totalPrice}
          </p>
        </div>
      )}

      <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/account/reservations" className="btn-gold">
          Mes réservations
        </Link>
        <Link href="/cabins" className="btn-outline">
          Retour aux cabanes
        </Link>
      </div>
    </div>
  );
}
