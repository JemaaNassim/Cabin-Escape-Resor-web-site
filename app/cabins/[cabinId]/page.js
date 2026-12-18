import Cabin from "@/app/_components/Cabin";
import Reservation from "@/app/_components/Reservation";
import Spinner from "@/app/_components/Spinner";
import { getCabin, getCabins } from "@/app/_lib/data-service";
import { ArrowDown } from "lucide-react";

import { Suspense } from "react";

export async function generateMetadata({ params }) {
  const cabin = await getCabin(params.cabinId);
  return {
    title: `Cabane ${cabin.name}`,
    description: cabin.description,
  };
}

export async function generateStaticParams() {
  const cabins = await getCabins();

  const ids = cabins.map((cabin) => ({ cabinId: String(cabin.id) }));

  return ids;
}

export default async function Page({ params }) {
  const cabin = await getCabin(params.cabinId);

  return (
    <div className="mx-auto max-w-6xl">
      <Cabin cabin={cabin} />

      <div id="reservation" className="mt-20 scroll-mt-24">
        <div className="mb-8 text-center">
          <p className="section-label justify-center">
            <ArrowDown className="h-3.5 w-3.5" />
            Réservation
          </p>
          <h2 className="mt-3 font-display text-3xl font-semibold text-primary-50 sm:text-4xl">
            Réservez {cabin.name} en quelques instants
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-primary-300">
            Sélectionnez vos dates, indiquez le nombre de voyageurs et ajoutez
            vos services. Le paiement se fait ensuite en ligne, en toute
            sécurité.
          </p>
        </div>

        <Suspense fallback={<Spinner />}>
          <Reservation cabin={cabin} />
        </Suspense>
      </div>
    </div>
  );
}
