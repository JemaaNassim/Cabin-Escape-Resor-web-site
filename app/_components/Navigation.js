import Link from "next/link";
import { auth } from "../_lib/auth";
import Image from "next/image";
import { CalendarDays, Menu, Sparkles, UserRound } from "lucide-react";

const links = [
  { href: "/cabins", label: "Nos cabanes" },
  { href: "/about", label: "Notre histoire" },
  { href: "/chatbot", label: "Concierge IA" },
];

export default async function Navigation() {
  const session = await auth();

  return (
    <nav className="flex items-center gap-2 sm:gap-4">
      <ul className="hidden items-center gap-8 text-sm font-medium lg:flex">
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              className="relative text-primary-200 transition-colors after:absolute after:-bottom-1.5 after:left-0 after:h-px after:w-0 after:bg-accent-400 after:transition-all after:duration-300 hover:text-accent-300 hover:after:w-full"
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>

      <Link
        href="/cabins"
        className="btn-gold hidden !px-5 !py-2.5 !text-[0.7rem] sm:inline-flex"
      >
        <CalendarDays className="h-4 w-4" />
        Réserver
      </Link>

      <Link
        href="/account"
        className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] py-2 pl-2 pr-3 text-sm font-medium text-primary-200 transition-colors hover:border-accent-500/40 hover:text-accent-200"
      >
        {session?.user?.image ? (
          <Image
            width={32}
            height={32}
            className="h-8 w-8 rounded-full object-cover ring-1 ring-accent-500/40"
            src={session.user.image}
            alt={session.user.name || "Photo de profil"}
            referrerPolicy="no-referrer"
          />
        ) : (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-800 text-primary-200">
            <UserRound className="h-4 w-4" />
          </span>
        )}
        <span className="hidden md:inline">
          {session?.user
            ? session.user.name?.split(" ")?.[0] || "Mon compte"
            : "Espace client"}
        </span>
      </Link>

      {/* Menu mobile sans JavaScript */}
      <details className="group relative lg:hidden">
        <summary
          className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/10 bg-white/[0.03] text-primary-200 transition-colors hover:text-accent-300 [&::-webkit-details-marker]:hidden"
          aria-label="Ouvrir le menu"
        >
          <Menu className="h-5 w-5" />
        </summary>
        <div className="absolute right-0 z-50 mt-3 w-60 overflow-hidden rounded-2xl border border-white/10 bg-primary-950/95 p-2 shadow-2xl backdrop-blur-xl">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-primary-200 transition-colors hover:bg-white/5 hover:text-accent-300"
            >
              {link.label === "Concierge IA" && (
                <Sparkles className="h-4 w-4 text-accent-400" />
              )}
              {link.label}
            </Link>
          ))}
          <Link
            href="/cabins"
            className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-accent-500 px-4 py-3 text-sm font-semibold text-primary-950 transition-colors hover:bg-accent-400"
          >
            <CalendarDays className="h-4 w-4" />
            Réserver un séjour
          </Link>
        </div>
      </details>
    </nav>
  );
}
