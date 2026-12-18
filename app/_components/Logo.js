import Image from "next/image";
import Link from "next/link";
import logo from "@/public/logo.png";

function Logo() {
  return (
    <Link
      href="/"
      className="group z-10 flex items-center gap-3"
      aria-label="Cabin Escape Resort — accueil"
    >
      <span className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-accent-500/10 ring-1 ring-accent-500/30 transition-transform duration-300 group-hover:scale-105">
        <Image
          src={logo}
          width={44}
          height={44}
          priority
          alt=""
          className="h-9 w-9 object-contain"
        />
      </span>
      <span className="hidden flex-col leading-none sm:flex">
        <span className="font-display text-[1.05rem] font-semibold tracking-wide text-primary-50">
          Cabin Escape
        </span>
        <span className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.3em] text-accent-400">
          Resort
        </span>
      </span>
    </Link>
  );
}

export default Logo;
