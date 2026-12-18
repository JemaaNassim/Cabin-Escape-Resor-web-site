import SignInButton from "../_components/SignInButton";
import { KeyRound, Sparkles } from "lucide-react";

export const metadata = {
  title: "Connexion",
};

export default function Page() {
  return (
    <div className="mx-auto mt-6 flex max-w-lg flex-col items-center rounded-3xl border border-white/10 bg-primary-900/30 px-6 py-12 text-center sm:px-10">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-500/10 text-accent-300">
        <KeyRound className="h-7 w-7" />
      </span>
      <h2 className="mt-6 font-display text-2xl font-semibold text-primary-50 sm:text-3xl">
        Accédez à votre espace
      </h2>
      <p className="mt-3 max-w-sm text-sm leading-relaxed text-primary-300">
        Connectez-vous pour réserver, retrouver vos séjours et gérer vos
        informations voyageur en toute simplicité.
      </p>

      <div className="mt-8">
        <SignInButton />
      </div>

      <p className="mt-6 flex items-center gap-2 text-xs text-primary-500">
        <Sparkles className="h-3.5 w-3.5 text-accent-500" />
        Connexion sécurisée · aucune donnée bancaire stockée
      </p>
    </div>
  );
}
