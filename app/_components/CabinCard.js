import Link from "next/link";
import { ArrowRight, Star, Users } from "lucide-react";
import CabinImage from "@/app/_components/CabinImage";

function CabinCard({ cabin, priority = false }) {
  const { id, name, maxCapacity, regularPrice, discount, image, description } =
    cabin;

  const finalPrice = regularPrice - discount;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-primary-900/30 shadow-card transition-all duration-500 hover:-translate-y-1 hover:border-accent-500/30 hover:shadow-glow">
      <Link
        href={`/cabins/${id}`}
        className="relative block aspect-[4/3] overflow-hidden"
        aria-label={`Découvrir la cabane ${name}`}
      >
        <CabinImage
          src={image}
          sizes="(max-width: 767px) 100vw, (max-width: 1279px) 50vw, 400px"
          alt={`Cabane ${name}`}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950 via-primary-950/20 to-transparent opacity-80" />

        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          {discount > 0 && (
            <span className="rounded-full bg-accent-500 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.12em] text-primary-950 shadow-lg">
              -${discount} / nuit
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-950/70 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-primary-100 backdrop-blur">
            <Star className="h-3 w-3 fill-accent-400 text-accent-400" />
            4,9
          </span>
        </div>

        <span className="absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-primary-950/70 px-3 py-1 text-[0.65rem] font-semibold uppercase tracking-[0.12em] text-primary-100 backdrop-blur">
          <Users className="h-3 w-3 text-accent-400" />
          {maxCapacity} pers.
        </span>

        <div className="absolute inset-x-5 bottom-4">
          <p className="font-display text-2xl font-semibold text-primary-50 drop-shadow">
            {name}
          </p>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <p className="clamp-2 text-sm leading-relaxed text-primary-300">
          {description ||
            "Une cabane chaleureuse au cœur de la nature, pensée pour se retrouver."}
        </p>

        <div className="mt-5 flex items-end justify-between gap-4 border-t border-white/5 pt-4">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-2xl font-semibold text-accent-300">
                ${finalPrice}
              </span>
              {discount > 0 && (
                <span className="text-sm text-primary-500 line-through">
                  ${regularPrice}
                </span>
              )}
            </p>
            <p className="text-[0.7rem] uppercase tracking-[0.18em] text-primary-500">
              par nuit
            </p>
          </div>

          <Link
            href={`/cabins/${id}`}
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-primary-200 transition-all hover:border-accent-500/50 hover:bg-accent-500 hover:text-primary-950"
          >
            Détails
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

export default CabinCard;
