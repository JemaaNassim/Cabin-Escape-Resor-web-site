import Image from "next/image";
import Link from "next/link";
import image1 from "@/public/about-1.jpg";
import image2 from "@/public/about-2.jpg";
import { ArrowRight, HeartHandshake, Leaf, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Notre histoire",
  description:
    "Cabin Escape Resort, un refuge familial en Tunisie depuis 2020 : cabanes de caractère, nature préservée et accueil sincère.",
};

const values = [
  {
    icon: Leaf,
    title: "Respect du vivant",
    text: "Des cabanes pensées pour s’effacer devant le paysage, avec une attention réelle à l’empreinte de chaque séjour.",
  },
  {
    icon: HeartHandshake,
    title: "Accueil familial",
    text: "Depuis 2020, nous recevons chaque voyageur comme un proche : avec simplicité, disponibilité et sincérité.",
  },
  {
    icon: ShieldCheck,
    title: "Sérénité",
    text: "Des réservations claires, des prix transparents et un paiement sécurisé. Vous n’avez qu’à profiter.",
  },
];

export default function Page() {
  return (
    <div className="space-y-24">
      <section className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr]">
        <div>
          <p className="section-label">Notre histoire</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-tight text-primary-50 sm:text-5xl">
            Un refuge né d’un amour
            <br />
            pour la nature
          </h1>

          <div className="mt-6 space-y-5 text-sm leading-relaxed text-primary-300 sm:text-base">
            <p>
              Cabin Escape Resort est né en 2020 d’un rêve simple : créer un
              endroit où le temps ralentit vraiment. Entre montagnes et
              littoral tunisien, nous avons imaginé des cabanes chaleureuses,
              ouvertes sur le paysage et pensées pour les moments partagés.
            </p>
            <p>
              Ici, le luxe ne se mesure pas à l’abondance mais à l’attention :
              une vue préservée, un feu qui crépite, un petit-déjeuner servi
              avec les produits du terroir, une famille qui vous accueille
              comme la sienne.
            </p>
            <p>
              Cinq ans plus tard, l’esprit n’a pas changé. Chaque cabane garde
              son caractère, chaque séjour reste unique, et chaque départ donne
              déjà envie de revenir.
            </p>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/cabins" className="btn-gold">
              Explorer les cabanes
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/chatbot" className="btn-outline">
              Parler à notre concierge
            </Link>
          </div>
        </div>

        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 shadow-card">
            <Image
              src={image1}
              alt="Famille réunie autour d’un feu devant une cabane"
              fill
              placeholder="blur"
              quality={85}
              sizes="(max-width: 1023px) 100vw, 520px"
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-5 -left-3 rounded-2xl border border-white/10 bg-primary-950/90 px-5 py-4 backdrop-blur-xl sm:-left-8">
            <p className="font-display text-2xl font-semibold text-accent-300">
              Depuis 2020
            </p>
            <p className="text-[0.65rem] uppercase tracking-[0.18em] text-primary-400">
              Une aventure familiale
            </p>
          </div>
        </div>
      </section>

      <section>
        <div className="text-center">
          <p className="section-label justify-center">Ce qui nous guide</p>
          <h2 className="section-title mt-3">Nos engagements</h2>
        </div>

        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {values.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-3xl border border-white/10 bg-primary-900/30 p-6 transition-colors hover:border-accent-500/30"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-300">
                <Icon className="h-5 w-5" />
              </span>
              <h3 className="mt-5 font-display text-xl font-semibold text-primary-50">
                {title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-primary-300">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="grid items-center gap-12 lg:grid-cols-[1fr_1.15fr]">
        <div className="relative order-2 aspect-square overflow-hidden rounded-[2rem] border border-white/10 shadow-card lg:order-1">
          <Image
            src={image2}
            alt="La famille qui gère Cabin Escape Resort"
            fill
            placeholder="blur"
            quality={85}
            sizes="(max-width: 1023px) 100vw, 520px"
            className="object-cover"
          />
        </div>

        <div className="order-1 lg:order-2">
          <p className="section-label">La famille</p>
          <h2 className="section-title mt-3">
            Vous n’êtes pas un client.
            <br />
            Vous êtes un invité.
          </h2>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-primary-300 sm:text-base">
            <p>
              Nous vivons ici, sur place, et c’est ce qui change tout. Un
              conseil de randonnée, une table réservée au bon endroit, un
              transfert organisé à la dernière minute : nous sommes là.
            </p>
            <p>
              Notre équipe reste volontairement réduite pour garder cette
              proximité. Vous croiserez les mêmes visages du premier jour au
              dernier, et c’est exactement ce que nous aimons.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              { value: "8", label: "cabanes uniques" },
              { value: "2–10", label: "voyageurs" },
              { value: "24/7", label: "concierge IA" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3"
              >
                <p className="font-display text-xl font-semibold text-accent-300">
                  {item.value}
                </p>
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-primary-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden rounded-[2rem] border border-accent-400/20 bg-gradient-to-br from-accent-400 via-accent-500 to-accent-700 px-6 py-14 text-primary-950 sm:px-12">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[3rem] border-primary-950/10" />
        <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">
              Venez écrire la suite avec nous
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-900/80">
              Une cabane, quelques jours, et le souvenir d’un endroit où l’on se
              sent vraiment chez soi.
            </p>
          </div>
          <Link
            href="/cabins"
            className="inline-flex items-center gap-2 rounded-full bg-primary-950 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-primary-50 transition-all hover:-translate-y-0.5 hover:bg-primary-900"
          >
            Réserver un séjour
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
