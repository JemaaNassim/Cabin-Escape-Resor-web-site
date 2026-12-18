import Link from "next/link";
import { Home } from "lucide-react";

function NotFound() {
  return (
    <div className="mx-auto mt-10 flex max-w-lg flex-col items-center rounded-3xl border border-white/10 bg-primary-900/30 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-300">
        <Home className="h-7 w-7" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold text-primary-50">
        Cabanes introuvables
      </h1>
      <p className="mt-3 text-sm text-primary-300">
        Cette cabane n’existe pas ou n’est plus disponible.
      </p>
      <Link href="/cabins" className="btn-gold mt-7">
        Voir toutes les cabanes
      </Link>
    </div>
  );
}

export default NotFound;
