"use client";

import { AlertTriangle } from "lucide-react";

export default function Error({ error, reset }) {
  return (
    <div className="mx-auto mt-10 flex max-w-lg flex-col items-center rounded-3xl border border-rose-500/20 bg-rose-500/5 px-6 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300">
        <AlertTriangle className="h-7 w-7" />
      </span>
      <h1 className="mt-6 font-display text-3xl font-semibold text-primary-50">
        Une erreur est survenue
      </h1>
      <p className="mt-3 max-w-sm text-sm text-primary-300">
        {error.message || "Impossible de charger cette page pour le moment."}
      </p>
      <button
        onClick={reset}
        className="mt-7 rounded-full bg-rose-500 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-rose-400"
      >
        Réessayer
      </button>
    </div>
  );
}
