"use client";

import {
  differenceInDays,
  isPast,
  isSameDay,
  isWithinInterval,
} from "date-fns";
import { fr } from "date-fns/locale";
import { DayPicker } from "react-day-picker";
import "react-day-picker/dist/style.css";
import { CalendarDays, Trash2 } from "lucide-react";
import { useReservation } from "./ReservationContext";

function isAlreadyBooked(range, datesArr) {
  return (
    range.from &&
    range.to &&
    datesArr.some((date) =>
      isWithinInterval(date, { start: range.from, end: range.to })
    )
  );
}

function DateSelector({ settings, cabin, bookedDates }) {
  const { range, setRange, resetRange } = useReservation();

  const displayRange = isAlreadyBooked(range, bookedDates) ? {} : range;

  const { regularPrice, discount } = cabin;
  const numNights = differenceInDays(displayRange.to, displayRange.from);
  const cabinPrice = numNights * (regularPrice - discount);

  const { minBookingLength, maxBookingLength } = settings;

  return (
    <div className="flex flex-col justify-between rounded-3xl border border-white/10 bg-primary-900/30">
      <div className="px-4 pt-6 sm:px-8">
        <p className="section-label">
          <CalendarDays className="h-3.5 w-3.5" />
          Vos dates
        </p>
        <p className="mt-2 text-xs text-primary-400">
          Séjour de {minBookingLength} à {maxBookingLength} nuits · 2 mois
          affichés
        </p>
      </div>

      <div className="overflow-x-auto px-2 py-2 sm:px-6">
        <DayPicker
          className="pt-4 place-self-center"
          mode="range"
          locale={fr}
          weekStartsOn={1}
          onSelect={setRange}
          selected={displayRange}
          min={minBookingLength + 1}
          max={maxBookingLength}
          fromMonth={new Date()}
          fromDate={new Date()}
          toYear={new Date().getFullYear() + 5}
          captionLayout="dropdown"
          numberOfMonths={2}
          disabled={(curDate) =>
            isPast(curDate) ||
            bookedDates.some((date) => isSameDay(date, curDate))
          }
        />
      </div>

      <div className="flex flex-col gap-4 border-t border-white/10 bg-accent-500 px-5 py-4 text-primary-950 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="flex flex-wrap items-baseline gap-x-5 gap-y-2">
          <p className="flex items-baseline gap-2">
            {discount > 0 ? (
              <>
                <span className="font-display text-2xl font-semibold">
                  ${regularPrice - discount}
                </span>
                <span className="text-sm font-semibold text-primary-800/70 line-through">
                  ${regularPrice}
                </span>
              </>
            ) : (
              <span className="font-display text-2xl font-semibold">
                ${regularPrice}
              </span>
            )}
            <span className="text-xs uppercase tracking-[0.1em]">/ nuit</span>
          </p>

          {numNights > 0 ? (
            <>
              <span className="rounded-full bg-primary-950/15 px-2.5 py-1 text-sm font-bold">
                × {numNights} nuits
              </span>
              <p className="text-sm">
                Total{" "}
                <span className="font-display text-xl font-semibold">
                  ${cabinPrice}
                </span>
              </p>
            </>
          ) : null}
        </div>

        {(range.from || range.to) && (
          <button
            type="button"
            onClick={resetRange}
            className="inline-flex items-center gap-1.5 self-start rounded-full border border-primary-950/25 px-3 py-1.5 text-[0.68rem] font-semibold uppercase tracking-[0.1em] transition-colors hover:bg-primary-950/10 sm:self-auto"
          >
            <Trash2 className="h-3 w-3" />
            Effacer
          </button>
        )}
      </div>
    </div>
  );
}

export default DateSelector;
