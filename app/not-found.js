import Link from "next/link";
import { Compass } from "lucide-react";

function NotFound() {
  return (
    <div className="mx-auto mt-10 flex max-w-lg flex-col items-center rounded-3xl border border-white/10 bg-primary-900/30 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-300">
        <Compass className="h-7 w-7" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold text-primary-50">
        Cette page semble s’être perdue en forêt
      </h1>
      <p className="mt-3 text-sm text-primary-300">
        La page que vous cherchez n’existe pas ou a été déplacée.
      </p>
      <Link href="/" className="btn-gold mt-7">
        Revenir à l’accueil
      </Link>
    </div>
  );
}

export default NotFound;
