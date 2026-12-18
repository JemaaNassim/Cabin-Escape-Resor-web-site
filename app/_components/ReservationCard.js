"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CreditCard,
  Pencil,
  Users,
} from "lucide-react";
import { format, formatDistance, isPast, isToday, parseISO } from "date-fns";
import { fr } from "date-fns/locale";
import DeleteReservation from "./DeleteReservation";
import CabinImage from "@/app/_components/CabinImage";

import PaymentModal from "./paiments";

export const formatDistanceFromNow = (dateStr) =>
  formatDistance(parseISO(dateStr), new Date(), {
    addSuffix: true,
    locale: fr,
  }).replace("environ ", "");

function ReservationCard({ booking, onDelete }) {
  const [showModal, setShowModal] = useState(false);
  const {
    id,
    startDate,
    endDate,
    numNights,
    totalPrice,
    numGuests,
    created_at,
    isPaid,
    cabins,
  } = booking;

  const cabinName = cabins?.name ?? "Cabane";
  const cabinImage = cabins?.image;

  return (
    <>
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-primary-900/30 transition-colors hover:border-white/20">
        <div className="flex flex-col sm:flex-row">
          <div className="relative h-44 w-full sm:h-auto sm:w-44 sm:shrink-0">
            <CabinImage
              src={cabinImage}
              alt={`Cabane ${cabinName}`}
              sizes="(max-width: 640px) 100vw, 176px"
              className="object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary-950/50 to-transparent sm:bg-gradient-to-r" />
          </div>

          <div className="flex flex-1 flex-col px-5 py-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-lg font-semibold text-primary-50">
                {numNights} nuits · {cabinName}
              </h3>
              <span
                className={`inline-flex h-6 items-center rounded-full px-2.5 text-[0.6rem] font-bold uppercase tracking-[0.12em] ${
                  isPast(new Date(startDate))
                    ? "bg-primary-800 text-primary-400"
                    : "bg-emerald-500/15 text-emerald-300"
                }`}
              >
                {isPast(new Date(startDate)) ? "Passé" : "À venir"}
              </span>
            </div>

            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-primary-300">
              <CalendarDays className="h-4 w-4 text-accent-400" />
              {format(new Date(startDate), "EEE dd MMM yyyy", { locale: fr })}
              <span className="text-primary-600">→</span>
              {format(new Date(endDate), "EEE dd MMM yyyy", { locale: fr })}
              <span className="text-xs text-primary-500">
                ({isToday(new Date(startDate))
                  ? "aujourd’hui"
                  : formatDistanceFromNow(startDate)})
              </span>
            </p>

            <div className="mt-4 flex flex-wrap items-baseline gap-4 border-t border-white/5 pt-3">
              <p className="font-display text-xl font-semibold text-accent-300">
                ${totalPrice}
              </p>
              <p className="flex items-center gap-1.5 text-sm text-primary-300">
                <Users className="h-4 w-4 text-primary-500" />
                {numGuests} voyageur{numGuests > 1 ? "s" : ""}
              </p>
              {isPaid ? (
                <span className="rounded-full bg-emerald-500/15 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-emerald-300">
                  Payé
                </span>
              ) : (
                <span className="rounded-full bg-amber-500/15 px-2.5 py-1 text-[0.6rem] font-bold uppercase tracking-[0.1em] text-amber-300">
                  En attente de paiement
                </span>
              )}
              <p className="ml-auto text-[0.68rem] text-primary-500">
                Réservé le{" "}
                {format(new Date(created_at), "dd MMM yyyy", { locale: fr })}
              </p>
            </div>
          </div>

          <div className="flex border-t border-white/10 sm:w-28 sm:flex-col sm:border-l sm:border-t-0">
            {!isPast(new Date(startDate)) && (
              <>
                {!isPaid && (
                  <Link
                    href={`/account/reservations/edit/${id}`}
                    className="group flex flex-1 items-center justify-center gap-2 border-r border-white/10 px-3 py-3 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-primary-300 transition-colors hover:bg-accent-500 hover:text-primary-950 sm:border-b sm:border-r-0"
                  >
                    <Pencil className="h-4 w-4 text-primary-500 group-hover:text-primary-900" />
                    Modifier
                  </Link>
                )}
                <DeleteReservation bookingId={id} onDelete={onDelete} />
                {!isPaid && (
                  <button
                    onClick={() => setShowModal(true)}
                    className="flex flex-1 items-center justify-center gap-2 px-3 py-3 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-primary-300 transition-colors hover:bg-accent-500 hover:text-primary-950"
                  >
                    <CreditCard className="h-4 w-4" />
                    Payer
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <PaymentModal
          bookingId={id}
          amount={totalPrice}
          onClose={() => setShowModal(false)}
          cabinName={cabinName}
        />
      )}
    </>
  );
}

export default ReservationCard;
