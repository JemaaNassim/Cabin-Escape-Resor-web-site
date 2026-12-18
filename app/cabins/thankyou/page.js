import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

export default function Page() {
  return (
    <div className="mx-auto mt-10 max-w-xl rounded-3xl border border-emerald-500/20 bg-emerald-500/5 px-6 py-14 text-center">
      <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-300">
        <CheckCircle2 className="h-8 w-8" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold text-primary-50">
        Merci pour votre réservation !
      </h1>
      <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-primary-300">
        Votre séjour est enregistré. Vous pouvez le retrouver, le modifier ou le
        régler depuis votre espace client.
      </p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        <Link href="/account/reservations" className="btn-gold">
          Gérer mes réservations
        </Link>
        <Link href="/cabins" className="btn-outline">
          Découvrir d’autres cabanes
        </Link>
      </div>
    </div>
  );
}
