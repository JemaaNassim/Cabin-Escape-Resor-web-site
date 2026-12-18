import Link from "next/link";
import Image from "next/image";
import bg from "@/public/bg.jpg";
import about1 from "@/public/about-1.jpg";
import CabinCard from "./_components/CabinCard";
import OpenChatButton from "./_components/chat/OpenChatButton";
import { getCabins, getSettings } from "./_lib/data-service";
import {
  ArrowRight,
  Baby,
  BadgeCheck,
  CalendarCheck,
  Coffee,
  Compass,
  Headphones,
  MapPin,
  Mountain,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Trees,
  Users,
} from "lucide-react";

export const revalidate = 3600;

const testimonials = [
  {
    name: "Sofia & Karim",
    origin: "Tunis",
    text: "Un week-end hors du temps. La cabane était magnifique, le petit-déjeuner généreux et l’accueil d’une gentillesse rare. Nous reviendrons en famille.",
  },
  {
    name: "Élodie M.",
    origin: "Paris",
    text: "Le concierge IA nous a trouvé la cabane parfaite et répondu à toutes nos questions en quelques secondes. Le séjour a dépassé nos attentes.",
  },
  {
    name: "Youssef B.",
    origin: "Sousse",
    text: "Entre montagnes et nature, c’est l’endroit idéal pour décompresser. Mention spéciale au transfert VIP et au bain à remous sous les étoiles.",
  },
];

const values = [
  {
    icon: Trees,
    title: "Nature préservée",
    text: "Des cabanes intégrées au paysage, sans compromis sur le confort.",
  },
  {
    icon: BadgeCheck,
    title: "Service sur mesure",
    text: "Petit-déjeuner, baby-sitting et transfert : tout est pensé pour vous.",
  },
  {
    icon: ShieldCheck,
    title: "Réservation sereine",
    text: "Disponibilités en temps réel et paiement sécurisé en ligne.",
  },
  {
    icon: Headphones,
    title: "Concierge 24/7",
    text: "Notre assistant IA répond instantanément, en français et en anglais.",
  },
];

export default async function Page() {
  let cabins = [];
  let settings = null;

  try {
    cabins = await getCabins();
  } catch (error) {
    console.error("Impossible de charger les cabanes :", error.message);
  }

  try {
    settings = await getSettings();
  } catch (error) {
    console.error("Impossible de charger les réglages :", error.message);
  }

  const featuredCabins = [...cabins]
    .sort((a, b) => b.regularPrice - a.regularPrice)
    .slice(0, 3);

  const services = [
    {
      icon: Coffee,
      title: "Petit-déjeuner",
      price: settings?.breakfastPrice ?? 15,
      unit: "/ personne / jour",
      text: "Produits frais et locaux servis dans votre cabane ou en terrasse.",
    },
    {
      icon: Baby,
      title: "Baby-sitting",
      price: settings?.babySitterPrice ?? 25,
      unit: "/ nuit",
      text: "Une personne de confiance pour veiller sur vos enfants le soir.",
    },
    {
      icon: Plane,
      title: "Transfert VIP",
      price: settings?.transportVip ?? 80,
      unit: "/ trajet",
      text: "Prise en charge à l’aéroport et route privée jusqu’au resort.",
    },
    {
      icon: Sparkles,
      title: "Concierge IA",
      price: 0,
      unit: "",
      text: "Disponibilités, tarifs, réservations : une aide immédiate, 24/7.",
    },
  ];

  return (
    <div className="pb-8">
      {/* ---------------------------------- HERO ---------------------------------- */}
      <section className="relative overflow-hidden rounded-[2rem] border border-white/10 shadow-card">
        <Image
          src={bg}
          alt="Cabanes nichées entre montagnes et forêts"
          fill
          priority
          placeholder="blur"
          quality={85}
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary-950 via-primary-950/80 to-primary-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-primary-950/80 via-transparent to-primary-950/20" />

        <div className="relative z-10 flex min-h-[560px] flex-col justify-center px-6 py-16 sm:px-10 lg:min-h-[620px] lg:px-16">
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-accent-500/30 bg-accent-500/10 px-4 py-1.5 text-[0.65rem] font-semibold uppercase tracking-[0.22em] text-accent-200 backdrop-blur">
            <MapPin className="h-3.5 w-3.5" />
            Tunisie · Refuge familial depuis 2020
          </span>

          <h1 className="mt-6 max-w-3xl font-display text-[2.6rem] font-semibold leading-[1.05] text-primary-50 sm:text-6xl lg:text-[4.25rem]">
            Votre échappée
            <br />
            <span className="text-gradient">au cœur de la nature</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-primary-200 sm:text-lg">
            Des cabanes de caractère entre montagnes et littoral, un accueil
            familial et des expériences qui ralentissent le temps. Bienvenue
            dans votre refuge.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <Link href="/cabins" className="btn-gold">
              <CalendarCheck className="h-4 w-4" />
              Découvrir les cabanes
            </Link>
            <OpenChatButton className="btn-outline">
              <Sparkles className="h-4 w-4 text-accent-300" />
              Parler au concierge
            </OpenChatButton>
          </div>

          <div className="mt-12 grid max-w-lg grid-cols-3 gap-3">
            {[
              { value: `${cabins.length || 8}`, label: "cabanes d’exception" },
              { value: "2–10", label: "voyageurs" },
              { value: "4,9/5", label: "note des clients" },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 backdrop-blur-md"
              >
                <p className="font-display text-xl font-semibold text-accent-300">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[0.68rem] leading-tight text-primary-300">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------- SERVICES ---------------------------------- */}
      <section className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {services.map(({ icon: Icon, title, price, unit, text }) => (
          <div
            key={title}
            className="group rounded-2xl border border-white/10 bg-primary-900/30 p-5 transition-colors hover:border-accent-500/30"
          >
            <div className="flex items-center justify-between">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
                <Icon className="h-5 w-5" />
              </span>
              <span className="text-right">
                <span className="font-display text-lg font-semibold text-primary-50">
                  {price > 0 ? `$${price}` : "Inclus"}
                </span>
                {unit && (
                  <span className="block text-[0.6rem] uppercase tracking-[0.14em] text-primary-500">
                    {unit}
                  </span>
                )}
              </span>
            </div>
            <p className="mt-4 font-semibold text-primary-100">{title}</p>
            <p className="mt-1 text-xs leading-relaxed text-primary-400">
              {text}
            </p>
          </div>
        ))}
      </section>

      {/* ---------------------------------- CABANES ---------------------------------- */}
      <section className="mt-24">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <p className="section-label">
              <Mountain className="h-3.5 w-3.5" />
              Nos refuges
            </p>
            <h2 className="section-title mt-3">
              Choisissez votre cabane
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-primary-300">
              Du cocon pour deux au lodge panoramique pour dix : chaque cabane a
              son caractère, son point de vue et ses petits plus.
            </p>
          </div>
          <Link
            href="/cabins"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/10 px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-primary-200 transition-colors hover:border-accent-500/50 hover:text-accent-300 sm:self-auto"
          >
            Voir les {cabins.length || 8} cabanes
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {featuredCabins.length > 0 ? (
            featuredCabins.map((cabin, index) => (
              <CabinCard
                key={cabin.id}
                cabin={cabin}
                priority={index === 0}
              />
            ))
          ) : (
            <div className="col-span-full rounded-3xl border border-white/10 bg-primary-900/30 p-10 text-center text-primary-300">
              Les cabanes seront bientôt de retour. Contactez-nous pour être
              prévenu.
            </div>
          )}
        </div>
      </section>

      {/* ---------------------------------- EXPÉRIENCE ---------------------------------- */}
      <section className="mt-24 grid items-center gap-12 lg:grid-cols-2">
        <div className="relative">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border border-white/10 shadow-card">
            <Image
              src={about1}
              alt="Famille réunie autour d’un feu devant une cabane"
              fill
              placeholder="blur"
              quality={85}
              sizes="(max-width: 1023px) 100vw, 560px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-950/80 via-transparent to-transparent" />
          </div>

          <div className="absolute -bottom-6 left-5 right-5 rounded-2xl border border-white/10 bg-primary-950/90 p-5 backdrop-blur-xl sm:left-8 sm:right-auto sm:max-w-xs">
            <p className="flex items-center gap-1 text-accent-400">
              {[0, 1, 2, 3, 4].map((star) => (
                <Star key={star} className="h-3.5 w-3.5 fill-current" />
              ))}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-primary-200">
              « On repart ressourcé, avec l’impression d’avoir été reçus comme
              en famille. »
            </p>
            <p className="mt-3 text-[0.7rem] uppercase tracking-[0.18em] text-primary-500">
              Sofia & Karim · Tunis
            </p>
          </div>
        </div>

        <div className="lg:pl-6">
          <p className="section-label">
            <Compass className="h-3.5 w-3.5" />
            L’expérience
          </p>
          <h2 className="section-title mt-3">
            Plus qu’un séjour,
            <br />
            un souvenir qui reste
          </h2>
          <p className="mt-5 text-sm leading-relaxed text-primary-300 sm:text-base">
            Cabane Escape Resort est né d’une idée simple : offrir un lieu où
            l’on ralentit vraiment. Ici, les matins commencent par le chant des
            oiseaux, les après-midis par une randonnée et les soirées par un
            feu ou un bain à remous sous les étoiles.
          </p>

          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {values.map(({ icon: Icon, title, text }) => (
              <div key={title} className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-primary-100">
                    {title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-primary-400">
                    {text}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-9 flex flex-wrap gap-3">
            <Link href="/about" className="btn-outline">
              Notre histoire
              <ArrowRight className="h-4 w-4" />
            </Link>
            <OpenChatButton className="btn-ghost">
              <Users className="h-4 w-4 text-accent-400" />
              Une question ? Discutez avec Mira
            </OpenChatButton>
          </div>
        </div>
      </section>

      {/* ---------------------------------- AVIS ---------------------------------- */}
      <section className="mt-24">
        <div className="text-center">
          <p className="section-label justify-center">
            <Star className="h-3.5 w-3.5 fill-current" />
            Ils ont séjourné chez nous
          </p>
          <h2 className="section-title mt-3">Des souvenirs, pas des avis</h2>
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((testimonial) => (
            <figure
              key={testimonial.name}
              className="flex flex-col rounded-3xl border border-white/10 bg-primary-900/30 p-6"
            >
              <div className="flex gap-1 text-accent-400">
                {[0, 1, 2, 3, 4].map((star) => (
                  <Star key={star} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 text-sm leading-relaxed text-primary-200">
                « {testimonial.text} »
              </blockquote>
              <figcaption className="mt-6 flex items-center gap-3 border-t border-white/5 pt-4">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-accent-500/15 font-display text-sm font-semibold text-accent-300">
                  {testimonial.name
                    .split(" ")
                    .map((part) => part[0])
                    .join("")
                    .slice(0, 2)}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-primary-100">
                    {testimonial.name}
                  </span>
                  <span className="block text-[0.7rem] uppercase tracking-[0.14em] text-primary-500">
                    {testimonial.origin}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* ---------------------------------- CTA ---------------------------------- */}
      <section className="relative mt-24 overflow-hidden rounded-[2rem] border border-accent-400/20 bg-gradient-to-br from-accent-400 via-accent-500 to-accent-700 px-6 py-14 text-primary-950 shadow-glow sm:px-12 lg:px-16">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[3rem] border-primary-950/10" />
        <div className="pointer-events-none absolute -bottom-24 -left-10 h-56 w-56 rounded-full border-[2.5rem] border-primary-950/10" />

        <div className="relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <p className="text-[0.68rem] font-bold uppercase tracking-[0.28em] text-primary-900/70">
              Disponibilités en temps réel
            </p>
            <h2 className="mt-3 font-display text-3xl font-semibold leading-tight sm:text-4xl">
              Prêt à vivre l’expérience
              <br />
              Cabin Escape ?
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-primary-900/80">
              Choisissez vos dates, votre cabane et vos services. Notre
              concierge IA peut vous accompagner à chaque étape — sauf pour le
              paiement, qui reste 100 % sécurisé en ligne.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/cabins"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary-950 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-primary-50 transition-all hover:-translate-y-0.5 hover:bg-primary-900"
            >
              Réserver maintenant
              <ArrowRight className="h-4 w-4" />
            </Link>
            <OpenChatButton className="inline-flex items-center justify-center gap-2 rounded-full border border-primary-950/25 px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.14em] text-primary-950 transition-all hover:-translate-y-0.5 hover:bg-primary-950/10">
              <Sparkles className="h-4 w-4" />
              Demander à Mira
            </OpenChatButton>
          </div>
        </div>
      </section>
    </div>
  );
}
