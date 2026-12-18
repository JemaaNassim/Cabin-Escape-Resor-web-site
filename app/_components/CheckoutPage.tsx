"use client";

import React, { useState } from "react";
import {
  useStripe,
  useElements,
  PaymentElement,
} from "@stripe/react-stripe-js";
import { AlertTriangle, Loader2, LockKeyhole } from "lucide-react";

const CheckoutPage = ({
  amount,
  clientSecret,
}: {
  amount: number;
  clientSecret: string;
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    if (!stripe || !elements) {
      return;
    }

    const { error: submitError } = await elements.submit();

    if (submitError) {
      setErrorMessage(submitError.message);
      setLoading(false);
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      clientSecret,
      confirmParams: {
        // Stripe ajoute payment_intent, payment_intent_client_secret et
        // redirect_status à l'URL de retour.
        return_url: `${window.location.origin}/payment-success`,
      },
    });

    if (error) {
      setErrorMessage(error.message);
    }

    setLoading(false);
  };

  if (!clientSecret || !stripe || !elements) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-8 text-primary-400">
        <Loader2 className="h-6 w-6 animate-spin text-accent-400" />
        <p className="text-xs">Préparation du paiement sécurisé…</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-primary-950/40 p-4">
        <PaymentElement />
      </div>

      {errorMessage && (
        <p className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/5 px-3 py-2 text-xs text-rose-300">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {errorMessage}
        </p>
      )}

      <button
        disabled={!stripe || loading}
        className="btn-gold w-full disabled:cursor-not-allowed disabled:animate-pulse disabled:opacity-60"
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Paiement en cours…
          </>
        ) : (
          <>
            <LockKeyhole className="h-4 w-4" />
            Payer ${amount}
          </>
        )}
      </button>
    </form>
  );
};

export default CheckoutPage;
