import Link from "next/link";
import { LockKeyhole } from "lucide-react";

function LoginMessage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 border-t border-white/10 bg-primary-800/40 px-8 py-14 text-center lg:border-l lg:border-t-0">
      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-300">
        <LockKeyhole className="h-6 w-6" />
      </span>
      <p className="max-w-xs text-base leading-relaxed text-primary-200">
        Connectez-vous pour réserver cette cabane et retrouver vos séjours dans
        votre espace client.
      </p>
      <Link href="/login" className="btn-gold">
        Se connecter
      </Link>
      <p className="text-xs text-primary-500">
        Connexion sécurisée avec Google
      </p>
    </div>
  );
}

export default LoginMessage;
