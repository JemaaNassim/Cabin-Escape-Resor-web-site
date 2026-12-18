"use client";

import Link from "next/link";
import {
  CalendarDaysIcon,
  HomeIcon,
  UserIcon,
} from "@heroicons/react/24/solid";
import SignOutButton from "./SignOutButton";
import { usePathname } from "next/navigation";

const navLinks = [
  {
    name: "Accueil",
    href: "/account",
    icon: <HomeIcon className="h-4 w-4 text-primary-500" />,
  },
  {
    name: "Réservations",
    href: "/account/reservations",
    icon: <CalendarDaysIcon className="h-4 w-4 text-primary-500" />,
  },
  {
    name: "Mon profil",
    href: "/account/profile",
    icon: <UserIcon className="h-4 w-4 text-primary-500" />,
  },
];

function SideNavigation() {
  const pathname = usePathname();

  return (
    <nav className="rounded-2xl border border-white/10 bg-primary-900/20 p-2 lg:border-0 lg:border-r lg:border-white/10 lg:bg-transparent lg:p-0 lg:pr-4">
      <ul className="flex gap-1 overflow-x-auto lg:h-full lg:flex-col lg:gap-1.5">
        {navLinks.map((link) => {
          const isActive = pathname === link.href;

          return (
            <li key={link.name} className="shrink-0 lg:shrink">
              <Link
                className={`flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-accent-500 text-primary-950"
                    : "text-primary-300 hover:bg-white/5 hover:text-accent-200"
                }`}
                href={link.href}
              >
                <span className={isActive ? "text-primary-900" : ""}>
                  {link.icon}
                </span>
                <span>{link.name}</span>
              </Link>
            </li>
          );
        })}

        <li className="shrink-0 lg:mt-auto lg:shrink">
          <SignOutButton />
        </li>
      </ul>
    </nav>
  );
}

export default SideNavigation;
