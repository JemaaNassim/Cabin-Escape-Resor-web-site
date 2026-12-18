"use client";

import { useState } from "react";
import { differenceInDays } from "date-fns";
import Image from "next/image";
import { Baby, Check, Coffee, Plane, Sparkles, Users } from "lucide-react";
import { useReservation } from "./ReservationContext";
import { createBooking } from "../_lib/actions";
import SubmitButton from "./SubmitButton";

function ReservationForm({ cabin, user, settings }) {
  const { range, resetRange } = useReservation();
  const { maxCapacity, regularPrice, discount, id } = cabin;

  const [numGuests, setNumGuests] = useState(1);
  const [hasBreakfast, setHasBreakfast] = useState(false);
  const [babysittingNights, setBabysittingNights] = useState(0);
  const [transfer, setTransfer] = useState(false);

  const startDate = range.from;
  const endDate = range.to;

  const numNights = startDate && endDate ? differenceInDays(endDate, startDate) : 0;
  const cabinPrice = numNights * (regularPrice - discount);

  const breakfastPrice = settings?.breakfastPrice ?? 0;
  const babySitterPrice = settings?.babySitterPrice ?? 0;
  const transportVip = settings?.transportVip ?? 0;

  const breakfastTotal = hasBreakfast
    ? breakfastPrice * numGuests * numNights
    : 0;
  const babysittingTotal = babySitterPrice * babysittingNights;
  const transferTotal = transfer ? transportVip : 0;
  const extrasPrice = breakfastTotal + babysittingTotal + transferTotal;
  const totalPrice = cabinPrice + extrasPrice;

  const bookingData = {
    startDate,
    endDate,
    cabinId: id,
  };

  const createBookingWithData = createBooking.bind(null, bookingData);

  return (
    <div className="overflow-hidden rounded-3xl border border-white/10 bg-primary-900/30">
      <div className="flex items-center justify-between gap-3 bg-primary-800/80 px-5 py-3 sm:px-8">
        <p className="text-xs uppercase tracking-[0.16em] text-primary-300">
          Connecté en tant que
        </p>

        <div className="flex items-center gap-3">
          <Image
            width="32"
            height="32"
            referrerPolicy="no-referrer"
            className="h-8 w-8 rounded-full object-cover ring-1 ring-accent-500/40"
            src={user.image}
            alt={user.name || "Photo de profil"}
          />
          <p className="text-sm font-medium text-primary-100">{user.name}</p>
        </div>
      </div>

      <form
        action={async (formData) => {
          await createBookingWithData(formData);
          resetRange();
        }}
        className="flex flex-col gap-5 px-5 py-7 text-base sm:px-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="numGuests"
              className="flex items-center gap-1.5 text-sm font-medium text-primary-200"
            >
              <Users className="h-4 w-4 text-accent-400" />
              Nombre de voyageurs
            </label>
            <select
              name="numGuests"
              id="numGuests"
              value={numGuests}
              onChange={(event) => setNumGuests(Number(event.target.value))}
              className="field"
              required
            >
              {Array.from({ length: maxCapacity }, (_, i) => i + 1).map((x) => (
                <option value={x} key={x}>
                  {x} {x === 1 ? "voyageur" : "voyageurs"}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="observations"
              className="text-sm font-medium text-primary-200"
            >
              Une demande particulière ?
            </label>
            <input
              name="observations"
              id="observations"
              className="field"
              placeholder="Allergies, animaux, arrivée tardive…"
            />
          </div>
        </div>

        <div>
          <p className="flex items-center gap-1.5 text-sm font-medium text-primary-200">
            <Sparkles className="h-4 w-4 text-accent-400" />
            Ajoutez des services
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                hasBreakfast
                  ? "border-accent-500/50 bg-accent-500/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <input
                type="checkbox"
                name="hasBreakfast"
                checked={hasBreakfast}
                onChange={(event) => setHasBreakfast(event.target.checked)}
                className="mt-1 h-4 w-4 accent-accent-500"
              />
              <span className="flex-1">
                <span className="flex items-center gap-1.5 text-sm font-medium text-primary-100">
                  <Coffee className="h-3.5 w-3.5 text-accent-400" />
                  Petit-déjeuner
                </span>
                <span className="mt-0.5 block text-xs text-primary-400">
                  ${breakfastPrice} / personne / jour
                </span>
              </span>
            </label>

            <label
              className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-3.5 transition-colors ${
                transfer
                  ? "border-accent-500/50 bg-accent-500/10"
                  : "border-white/10 bg-white/[0.02] hover:border-white/20"
              }`}
            >
              <input
                type="checkbox"
                name="transfer"
                checked={transfer}
                onChange={(event) => setTransfer(event.target.checked)}
                className="mt-1 h-4 w-4 accent-accent-500"
              />
              <span className="flex-1">
                <span className="flex items-center gap-1.5 text-sm font-medium text-primary-100">
                  <Plane className="h-3.5 w-3.5 text-accent-400" />
                  Transfert VIP
                </span>
                <span className="mt-0.5 block text-xs text-primary-400">
                  ${transportVip} / trajet
                </span>
              </span>
            </label>

            <label className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-3.5 sm:col-span-2">
              <Baby className="mt-0.5 h-4 w-4 shrink-0 text-accent-400" />
              <span className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <span>
                  <span className="block text-sm font-medium text-primary-100">
                    Baby-sitting
                  </span>
                  <span className="text-xs text-primary-400">
                    ${babySitterPrice} / nuit
                  </span>
                </span>
                <select
                  name="babysittingNights"
                  value={babysittingNights}
                  onChange={(event) =>
                    setBabysittingNights(Number(event.target.value))
                  }
                  className="rounded-xl border border-white/10 bg-primary-950/70 px-3 py-2 text-sm text-primary-100 focus:border-accent-500 focus:outline-none"
                >
                  <option value={0}>Aucune</option>
                  {Array.from({ length: Math.max(numNights, 0) }, (_, i) => i + 1).map(
                    (nights) => (
                      <option value={nights} key={nights}>
                        {nights} nuit{nights > 1 ? "s" : ""}
                      </option>
                    )
                  )}
                </select>
              </span>
            </label>
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-primary-950/50 p-4">
          <div className="space-y-1.5 text-sm text-primary-300">
            <p className="flex justify-between">
              <span>
                Cabane · {numNights > 0 ? `${numNights} nuits` : "dates à choisir"}
              </span>
              <span>${cabinPrice}</span>
            </p>
            {hasBreakfast && (
              <p className="flex justify-between">
                <span>Petit-déjeuner</span>
                <span>${breakfastTotal}</span>
              </p>
            )}
            {babysittingNights > 0 && (
              <p className="flex justify-between">
                <span>Baby-sitting</span>
                <span>${babysittingTotal}</span>
              </p>
            )}
            {transfer && (
              <p className="flex justify-between">
                <span>Transfert VIP</span>
                <span>${transferTotal}</span>
              </p>
            )}
          </div>
          <div className="mt-3 flex items-baseline justify-between border-t border-white/10 pt-3">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-primary-400">
              Total
            </span>
            <span className="font-display text-2xl font-semibold text-accent-300">
              ${totalPrice}
            </span>
          </div>
        </div>

        <div className="flex flex-col-reverse items-stretch justify-end gap-3 sm:flex-row sm:items-center">
          {!(startDate && endDate) ? (
            <p className="text-sm text-primary-400">
              Commencez par sélectionner vos dates dans le calendrier.
            </p>
          ) : (
            <>
              <p className="flex items-center gap-1.5 text-xs text-primary-400">
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Paiement sécurisé après confirmation
              </p>
              <SubmitButton pendingLabel="Réservation…">
                Réserver maintenant
              </SubmitButton>
            </>
          )}
        </div>
      </form>
    </div>
  );
}

export default ReservationForm;
