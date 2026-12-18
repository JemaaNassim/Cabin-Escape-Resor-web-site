"use client";

import { useEffect, useState } from "react";
import CheckoutPage from "../_components/CheckoutPage";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { AlertTriangle, Loader2, LockKeyhole, X } from "lucide-react";

if (process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY === undefined) {
  throw new Error("NEXT_PUBLIC_STRIPE_PUBLIC_KEY is not defined");
}
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLIC_KEY);

export default function PaymentModal({ onClose, bookingId, amount, cabinName }) {
  const [clientSecret, setClientSecret] = useState("");
  const [serverAmount, setServerAmount] = useState(amount);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  useEffect(() => {
    let cancelled = false;

    async function loadIntent() {
      try {
        const response = await fetch("/api/create-payment-intent", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ bookingId }),
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Paiement indisponible.");
        }

        if (!cancelled) {
          setClientSecret(data.clientSecret);
          if (typeof data.amount === "number") setServerAmount(data.amount);
        }
      } catch (error) {
        if (!cancelled) setErrorMessage(error.message);
      }
    }

    if (bookingId) loadIntent();
    return () => {
      cancelled = true;
    };
  }, [bookingId]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Fermer la fenêtre de paiement"
        onClick={onClose}
        className="absolute inset-0 bg-primary-950/80 backdrop-blur-sm"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Paiement sécurisé"
        className="relative z-10 flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-white/10 bg-primary-900 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 border-b border-white/10 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-500/10 text-accent-300">
              <LockKeyhole className="h-4 w-4" />
            </span>
            <div>
              <p className="text-sm font-semibold text-primary-50">
                Paiement sécurisé
              </p>
              <p className="text-[0.65rem] uppercase tracking-[0.16em] text-primary-500">
                Via Stripe
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-primary-400 transition-colors hover:bg-white/5 hover:text-primary-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          <div className="rounded-2xl border border-white/10 bg-primary-950/50 px-5 py-4">
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.2em] text-primary-500">
              Séjour
            </p>
            <h2 className="mt-1 font-display text-xl font-semibold text-primary-50">
              {cabinName}
            </h2>
            <div className="mt-3 flex items-baseline justify-between gap-3 border-t border-white/10 pt-3">
              <span className="text-xs uppercase tracking-[0.16em] text-primary-400">
                Montant à régler
              </span>
              <span className="font-display text-2xl font-semibold text-accent-300">
                ${serverAmount}
              </span>
            </div>
          </div>

          <div className="mt-5">
            {errorMessage ? (
              <p className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-4 py-3 text-sm text-rose-300">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                {errorMessage}
              </p>
            ) : !clientSecret ? (
              <div className="flex flex-col items-center justify-center gap-3 py-8 text-primary-400">
                <Loader2 className="h-6 w-6 animate-spin text-accent-400" />
                <p className="text-xs">Préparation du paiement sécurisé…</p>
              </div>
            ) : (
              <Elements
                stripe={stripePromise}
                options={{
                  clientSecret,
                  appearance: {
                    theme: "night",
                    variables: {
                      colorPrimary: "#C69963",
                      colorBackground: "#141C24",
                      colorText: "#E1E8EF",
                      colorDanger: "#f87171",
                      borderRadius: "12px",
                      fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
                    },
                  },
                }}
              >
                <CheckoutPage
                  amount={serverAmount}
                  clientSecret={clientSecret}
                />
              </Elements>
            )}
          </div>
        </div>

        <p className="flex items-center justify-center gap-1.5 border-t border-white/10 px-6 py-3 text-center text-[0.68rem] text-primary-500">
          <LockKeyhole className="h-3 w-3" />
          Aucune donnée bancaire n’est stockée par Cabin Escape Resort.
        </p>
      </div>
    </div>
  );
}
