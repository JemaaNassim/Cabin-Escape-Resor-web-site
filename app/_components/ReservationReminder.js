"use client";

import { CalendarDays, X } from "lucide-react";
import { format } from "date-fns";
import { fr } from "date-fns/locale";
import { useReservation } from "./ReservationContext";

function ReservationReminder() {
  const { range, resetRange } = useReservation();

  if (!range.from || !range.to) return null;

  return (
    <div className="fixed bottom-24 left-1/2 z-30 flex w-[calc(100%-1.5rem)] max-w-xl -translate-x-1/2 items-center gap-4 rounded-2xl bg-accent-500 px-5 py-4 text-primary-950 shadow-2xl sm:bottom-8 sm:rounded-full sm:px-7">
      <CalendarDays className="hidden h-6 w-6 shrink-0 sm:block" />
      <p className="flex-1 text-sm font-semibold leading-snug">
        N’oubliez pas de réserver vos dates
        <span className="block text-xs font-medium text-primary-900/80">
          du {format(new Date(range.from), "dd MMM yyyy", { locale: fr })} au{" "}
          {format(new Date(range.to), "dd MMM yyyy", { locale: fr })}
        </span>
      </p>
      <button
        type="button"
        className="rounded-full p-1.5 transition-colors hover:bg-primary-950/10"
        onClick={resetRange}
        aria-label="Fermer le rappel"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

export default ReservationReminder;
