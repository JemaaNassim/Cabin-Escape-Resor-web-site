import { Suspense } from "react";
import CabinList from "../_components/CabinList";
import Spinner from "../_components/Spinner";
import Filter from "../_components/Filter";
import ReservationReminder from "../_components/ReservationReminder";
import { Compass, Mountain, Users, Sparkles } from "lucide-react";

export const revalidate = 3600;

export const metadata = {
  title: "Nos cabanes",
  description:
    "Découvrez nos cabanes de luxe en Tunisie : du cocon pour deux au lodge panoramique pour dix voyageurs.",
};

export default function Page({ searchParams }) {
  const filter = searchParams?.capacity ?? "all";

  return (
    <div>
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-primary-900/70 via-primary-900/30 to-primary-950 px-6 py-12 sm:px-10 lg:px-14">
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-accent-500/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl">
          <p className="section-label">
            <Mountain className="h-3.5 w-3.5" />
            Notre collection
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-tight text-primary-50 sm:text-5xl">
            Des cabanes qui vous ressemblent
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-primary-300 sm:text-base">
            Cabanes douillettes, lodges familiaux ou refuges panoramiques :
            chaque adresse a été pensée pour se reconnecter à l’essentiel.
            Choisissez votre ambiance, nous nous occupons du reste.
          </p>

          <div className="mt-7 flex flex-wrap gap-3 text-xs text-primary-300">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2">
              <Users className="h-3.5 w-3.5 text-accent-400" />
              2 à 10 voyageurs
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2">
              <Compass className="h-3.5 w-3.5 text-accent-400" />
              Entre montagnes et littoral
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2">
              <Sparkles className="h-3.5 w-3.5 text-accent-400" />
              Services sur mesure
            </span>
          </div>
        </div>
      </section>

      <div className="mt-10 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <p className="text-sm text-primary-400">
          Affinez votre recherche par capacité d’accueil.
        </p>
        <Filter />
      </div>

      <div className="mt-8">
        <Suspense fallback={<Spinner />} key={filter}>
          <CabinList filter={filter} />
          <ReservationReminder />
        </Suspense>
      </div>
    </div>
  );
}
