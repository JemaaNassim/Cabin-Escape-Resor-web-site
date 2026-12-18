import { differenceInDays, format, isBefore, parseISO, startOfToday } from "date-fns";
import { z } from "zod";
import { supabase } from "./supabase";

export class BookingValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "BookingValidationError";
  }
}

const dateInputSchema = z.union([z.string(), z.date()]);

const bookingInputSchema = z.object({
  cabinId: z.coerce.number().int().positive("Cabane invalide."),
  startDate: dateInputSchema,
  endDate: dateInputSchema,
  numGuests: z.coerce
    .number()
    .int()
    .min(1, "Le nombre de voyageurs doit être au moins 1."),
  hasBreakfast: z.boolean().optional().default(false),
  babysittingNights: z.coerce
    .number()
    .int()
    .min(0, "Nombre de nuits de baby-sitting invalide.")
    .optional()
    .default(0),
  transfer: z.boolean().optional().default(false),
  observations: z.string().max(700).optional().default(""),
});

export function toDateString(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : format(value, "yyyy-MM-dd");
  }
  if (typeof value === "string") {
    const parsed = parseISO(value);
    return Number.isNaN(parsed.getTime()) ? null : format(parsed, "yyyy-MM-dd");
  }
  return null;
}

export async function getSettingsValues() {
  const { data, error } = await supabase.from("settings").select("*").single();
  // Fallback values if settings table is empty or not configured
  const defaults = {
    minBookingLength: 2,
    maxBookingLength: 30,
    breakfastPrice: 15,
    babySitterPrice: 25,
    transportVip: 80,
  };
  if (error || !data) {
    console.warn("Settings table empty or error:", error?.message || "no data");
    return defaults;
  }
  return {
    minBookingLength: Number(data.minBookingLength) || defaults.minBookingLength,
    maxBookingLength: Number(data.maxBookingLength) || defaults.maxBookingLength,
    breakfastPrice: Number(data.breakfastPrice) || defaults.breakfastPrice,
    babySitterPrice: Number(data.babySitterPrice) || defaults.babySitterPrice,
    transportVip: Number(data.transportVip) || defaults.transportVip,
  };
}

export async function getCabinForBooking(cabinId) {
  const { data, error } = await supabase
    .from("cabins")
    .select("id, name, maxCapacity, regularPrice, discount")
    .eq("id", cabinId)
    .single();

  if (error || !data) {
    throw new BookingValidationError("Cabane introuvable.");
  }
  return data;
}

export async function checkBookingOverlap({
  cabinId,
  startDate,
  endDate,
  excludeBookingId = null,
}) {
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  const { data, error } = await supabase
    .from("bookings")
    .select("id, startDate, endDate, status")
    .eq("cabinId", cabinId);

  if (error) {
    throw new BookingValidationError(
      "Impossible de vérifier les disponibilités pour le moment."
    );
  }

  const conflicts = (data || []).filter((booking) => {
    if (excludeBookingId && Number(booking.id) === Number(excludeBookingId)) {
      return false;
    }
    if (booking.status === "cancelled") return false;

    const bookingStart = parseISO(toDateString(booking.startDate) || "");
    const bookingEnd = parseISO(toDateString(booking.endDate) || "");
    if (Number.isNaN(bookingStart.getTime()) || Number.isNaN(bookingEnd.getTime())) {
      return false;
    }

    // Chevauchement si [start, end[ et [bookingStart, bookingEnd[ se croisent
    return isBefore(bookingStart, end) && isBefore(start, bookingEnd);
  });

  return conflicts;
}

/**
 * Valide les données et recalcule intégralement le prix côté serveur.
 * Aucune valeur de prix, de durée ou de total provenant du client n'est utilisée.
 */
export async function computeBookingQuote(rawInput, { enforceFuture = true } = {}) {
  const parsed = bookingInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    throw new BookingValidationError(first?.message || "Données de réservation invalides.");
  }

  const input = parsed.data;
  const startDate = toDateString(input.startDate);
  const endDate = toDateString(input.endDate);

  if (!startDate || !endDate) {
    throw new BookingValidationError("Dates invalides. Utilisez le format YYYY-MM-DD.");
  }

  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (enforceFuture && isBefore(start, startOfToday())) {
    throw new BookingValidationError("La date d’arrivée est déjà passée.");
  }

  const numNights = differenceInDays(end, start);
  if (numNights < 1) {
    throw new BookingValidationError(
      "La date de départ doit être après la date d’arrivée."
    );
  }

  const [cabin, settings] = await Promise.all([
    getCabinForBooking(input.cabinId),
    getSettingsValues(),
  ]);

  if (numNights < settings.minBookingLength) {
    throw new BookingValidationError(
      `Le séjour minimum est de ${settings.minBookingLength} nuits.`
    );
  }
  if (numNights > settings.maxBookingLength) {
    throw new BookingValidationError(
      `Le séjour maximum est de ${settings.maxBookingLength} nuits.`
    );
  }
  if (input.numGuests > cabin.maxCapacity) {
    throw new BookingValidationError(
      `Cette cabane accueille au maximum ${cabin.maxCapacity} voyageurs.`
    );
  }

  const babysittingNights = Math.min(input.babysittingNights, numNights);
  const nightlyRate = Number(cabin.regularPrice) - Number(cabin.discount || 0);
  const cabinPrice = Math.round(nightlyRate * numNights);

  const breakfastTotal = input.hasBreakfast
    ? Math.round(settings.breakfastPrice * input.numGuests * numNights)
    : 0;
  const babysittingTotal = Math.round(
    settings.babySitterPrice * babysittingNights
  );
  const transferTotal = input.transfer ? Math.round(settings.transportVip) : 0;
  const extrasPrice = breakfastTotal + babysittingTotal + transferTotal;
  const totalPrice = cabinPrice + extrasPrice;

  const servicesSummary = [
    input.hasBreakfast && `Petit-déjeuner ($${breakfastTotal})`,
    babysittingNights > 0 &&
      `Baby-sitting ${babysittingNights} nuit(s) ($${babysittingTotal})`,
    input.transfer && `Transfert VIP ($${transferTotal})`,
  ]
    .filter(Boolean)
    .join(", ");

  const observations = input.observations.slice(0, 700);
  const finalObservations = servicesSummary
    ? `${observations}\nServices : ${servicesSummary}`.trim().slice(0, 1000)
    : observations.slice(0, 1000);

  return {
    cabin,
    settings,
    cabinId: cabin.id,
    startDate,
    endDate,
    numNights,
    numGuests: input.numGuests,
    hasBreakfast: input.hasBreakfast,
    babysittingNights,
    transfer: input.transfer,
    cabinPrice,
    extrasPrice,
    totalPrice,
    breakfastTotal,
    babysittingTotal,
    transferTotal,
    servicesSummary,
    observations: finalObservations,
  };
}

export async function createBookingForGuest({ guestId, ...rawInput }) {
  if (!guestId) {
    throw new BookingValidationError("Vous devez être connecté pour réserver.");
  }

  const quote = await computeBookingQuote(rawInput);

  const conflicts = await checkBookingOverlap({
    cabinId: quote.cabinId,
    startDate: quote.startDate,
    endDate: quote.endDate,
  });

  if (conflicts.length > 0) {
    throw new BookingValidationError(
      "Ces dates ne sont plus disponibles pour cette cabane. Choisissez une autre période."
    );
  }

  const { data, error } = await supabase
    .from("bookings")
    .insert([
      {
        startDate: quote.startDate,
        endDate: quote.endDate,
        numNights: quote.numNights,
        numGuests: quote.numGuests,
        cabinPrice: quote.cabinPrice,
        extrasPrice: quote.extrasPrice,
        totalPrice: quote.totalPrice,
        guestId,
        cabinId: quote.cabinId,
        observations: quote.observations,
        status: "unconfirmed",
        hasBreakfast: quote.hasBreakfast,
        babysittingNights: quote.babysittingNights,
        transfer: quote.transfer,
        isPaid: false,
      },
    ])
    .select("id")
    .single();

  if (error) {
    console.error("createBookingForGuest: Supabase error:", {
      code: error.code,
      message: error.message,
      details: error.details,
      hint: error.hint,
      guestId,
      cabinId: quote.cabinId,
    });
    throw new BookingValidationError(
      `La réservation n'a pas pu être créée : ${error.message || error.code}`
    );
  }

  return { ...quote, bookingId: data.id };
}

/**
 * Recalcule les prestations d'une réservation existante après changement
 * du nombre de voyageurs ou des options (les dates ne changent pas ici).
 */
export async function recomputeExistingBooking(booking, updates = {}) {
  const settings = await getSettingsValues();
  const cabin = await getCabinForBooking(booking.cabinId);

  const numGuests = Number(updates.numGuests ?? booking.numGuests);
  if (!Number.isInteger(numGuests) || numGuests < 1) {
    throw new BookingValidationError("Le nombre de voyageurs doit être au moins 1.");
  }
  if (numGuests > cabin.maxCapacity) {
    throw new BookingValidationError(
      `Cette cabane accueille au maximum ${cabin.maxCapacity} voyageurs.`
    );
  }

  const numNights = Number(booking.numNights) || 1;
  const hasBreakfast = Boolean(booking.hasBreakfast);
  const babysittingNights = Math.min(
    Math.max(0, Number(booking.babysittingNights) || 0),
    numNights
  );
  const transfer = Boolean(booking.transfer);

  const cabinPrice = Math.round(
    (Number(cabin.regularPrice) - Number(cabin.discount || 0)) * numNights
  );
  const breakfastTotal = hasBreakfast
    ? Math.round(settings.breakfastPrice * numGuests * numNights)
    : 0;
  const babysittingTotal = Math.round(
    settings.babySitterPrice * babysittingNights
  );
  const transferTotal = transfer ? Math.round(settings.transportVip) : 0;
  const extrasPrice = breakfastTotal + babysittingTotal + transferTotal;

  return {
    numGuests,
    cabinPrice,
    extrasPrice,
    totalPrice: cabinPrice + extrasPrice,
  };
}
