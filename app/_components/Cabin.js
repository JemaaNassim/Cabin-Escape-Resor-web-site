import TextExpander from "@/app/_components/TextExpander";
import Gallery from "@/app/_components/Gallery";
import {
  Bath,
  Car,
  Flame,
  MapPin,
  ShieldCheck,
  Star,
  Users,
  UtensilsCrossed,
  Wifi,
} from "lucide-react";

const amenities = [
  { icon: Wifi, label: "Wi-Fi haut débit" },
  { icon: UtensilsCrossed, label: "Cuisine équipée" },
  { icon: Bath, label: "Bain à remous" },
  { icon: Flame, label: "Cheminée" },
  { icon: Car, label: "Parking privé" },
  { icon: ShieldCheck, label: "Linge & serviettes" },
];

function Cabin({ cabin }) {
  const {
    name,
    maxCapacity,
    regularPrice,
    discount,
    description,
    images = [],
  } = cabin;

  const finalPrice = regularPrice - discount;

  return (
    <section>
      <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <p className="section-label">
            <MapPin className="h-3.5 w-3.5" />
            Tunisie · Entre montagnes et littoral
          </p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-primary-50 sm:text-5xl">
            Cabane <span className="text-gradient">{name}</span>
          </h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-primary-300">
            <span className="inline-flex items-center gap-1.5">
              <Star className="h-4 w-4 fill-accent-400 text-accent-400" />
              <span className="font-semibold text-primary-100">4,9</span> · 128
              avis
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="h-4 w-4 text-accent-400" />
              Jusqu’à <span className="font-semibold text-primary-100">{maxCapacity}</span>{" "}
              voyageurs
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent-400" />
              Paiement sécurisé
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 rounded-2xl border border-white/10 bg-primary-900/40 px-5 py-4">
          <div>
            <p className="flex items-baseline gap-2">
              <span className="font-display text-3xl font-semibold text-accent-300">
                ${finalPrice}
              </span>
              {discount > 0 && (
                <span className="text-sm text-primary-500 line-through">
                  ${regularPrice}
                </span>
              )}
            </p>
            <p className="text-[0.68rem] uppercase tracking-[0.18em] text-primary-500">
              par nuit
            </p>
          </div>
          {discount > 0 && (
            <span className="rounded-full bg-accent-500/15 px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.1em] text-accent-300">
              -${discount} / nuit
            </span>
          )}
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.55fr_1fr]">
        <Gallery images={images} name={name} />

        <aside className="flex h-fit flex-col gap-6 rounded-[1.75rem] border border-white/10 bg-primary-900/30 p-6 shadow-card lg:sticky lg:top-24">
          <div>
            <h2 className="font-display text-xl font-semibold text-primary-50">
              L’esprit de la cabane
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-primary-300">
              <TextExpander>{description}</TextExpander>
            </p>
          </div>

          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.2em] text-primary-500">
              Équipements
            </p>
            <ul className="mt-3 grid grid-cols-2 gap-3">
              {amenities.map(({ icon: Icon, label }) => (
                <li
                  key={label}
                  className="flex items-center gap-2 text-xs text-primary-300"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-accent-500/10 text-accent-300">
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  {label}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-accent-500/20 bg-accent-500/5 p-4">
            <p className="text-xs leading-relaxed text-primary-300">
              <span className="font-semibold text-accent-200">
                Annulation flexible.
              </span>{" "}
              Choisissez vos dates ci-dessous : les disponibilités sont mises à
              jour en temps réel.
            </p>
          </div>

          <a href="#reservation" className="btn-gold w-full">
            Vérifier les disponibilités
          </a>
        </aside>
      </div>
    </section>
  );
}

export default Cabin;
