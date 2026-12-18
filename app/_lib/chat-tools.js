import {
  differenceInDays,
  format,
  isBefore,
  isPast,
  parseISO,
  startOfToday,
} from "date-fns";
import { fr } from "date-fns/locale";
import { revalidatePath } from "next/cache";
import { auth } from "./auth";
import { supabase } from "./supabase";

const money = (value) => `$${Math.round(Number(value) || 0)}`;

const dateFr = (value) => {
  try {
    return format(new Date(value), "dd MMM yyyy", { locale: fr });
  } catch {
    return String(value);
  }
};

const safeSession = async () => {
  try {
    return await auth();
  } catch {
    return null;
  }
};

async function getSettingsValues() {
  const { data } = await supabase.from("settings").select("*").single();

  return {
    minBookingLength: data?.minBookingLength ?? 2,
    maxBookingLength: data?.maxBookingLength ?? 30,
    breakfastPrice: data?.breakfastPrice ?? 0,
    babySitterPrice: data?.babySitterPrice ?? 0,
    transportVip: data?.transportVip ?? 0,
  };
}

async function getCabinById(cabinId) {
  const { data, error } = await supabase
    .from("cabins")
    .select(
      "id, name, maxCapacity, regularPrice, discount, description, image"
    )
    .eq("id", cabinId)
    .single();

  if (error || !data) return null;
  return data;
}

function normalizeDates(startDate, endDate) {
  const start = parseISO(startDate);
  const end = parseISO(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()))
    return { error: "Dates invalides. Utilisez le format YYYY-MM-DD." };

  if (isBefore(start, startOfToday()))
    return { error: "La date d’arrivée est déjà passée." };

  const numNights = differenceInDays(end, start);

  if (numNights < 1)
    return { error: "La date de départ doit être après la date d’arrivée." };

  return {
    start,
    end,
    numNights,
    startDate: format(start, "yyyy-MM-dd"),
    endDate: format(end, "yyyy-MM-dd"),
  };
}

export async function listCabins() {
  const { data, error } = await supabase
    .from("cabins")
    .select("id, name, maxCapacity, regularPrice, discount, description")
    .order("id");

  if (error) {
    console.error(error);
    return { error: "Impossible de charger les cabanes pour le moment." };
  }

  return {
    cabins: data.map((cabin) => ({
      id: cabin.id,
      name: cabin.name,
      maxCapacity: cabin.maxCapacity,
      pricePerNight: cabin.regularPrice - cabin.discount,
      regularPrice: cabin.regularPrice,
      discount: cabin.discount,
      description: (cabin.description || "").slice(0, 180),
    })),
  };
}

export async function getCabinDetails({ cabinId }) {
  const cabin = await getCabinById(cabinId);

  if (!cabin)
    return { error: "Cabane introuvable. Utilisez listCabins pour les IDs." };

  return {
    cabin: {
      id: cabin.id,
      name: cabin.name,
      maxCapacity: cabin.maxCapacity,
      pricePerNight: cabin.regularPrice - cabin.discount,
      regularPrice: cabin.regularPrice,
      discount: cabin.discount,
      description: cabin.description,
      amenities: [
        "Wi-Fi haut débit",
        "Cuisine équipée",
        "Bain à remous",
        "Cheminée",
        "Parking privé",
        "Linge et serviettes fournis",
      ],
    },
  };
}

export async function getServices() {
  const settings = await getSettingsValues();

  return {
    services: [
      {
        name: "Petit-déjeuner",
        price: settings.breakfastPrice,
        unit: "par personne et par jour",
      },
      {
        name: "Baby-sitting",
        price: settings.babySitterPrice,
        unit: "par nuit",
      },
      {
        name: "Transfert VIP aéroport",
        price: settings.transportVip,
        unit: "par trajet",
      },
    ],
    bookingRules: {
      minNights: settings.minBookingLength,
      maxNights: settings.maxBookingLength,
      checkIn: "15h00",
      checkOut: "11h00",
    },
  };
}

export async function checkAvailability({
  cabinId,
  startDate,
  endDate,
  ignoreBookingId = null,
}) {
  const dates = normalizeDates(startDate, endDate);
  if (dates.error) return { available: false, reason: dates.error };

  const cabin = await getCabinById(cabinId);
  if (!cabin) return { available: false, reason: "Cabane introuvable." };

  const { data, error } = await supabase
    .from("bookings")
    .select("id, startDate, endDate, status")
    .eq("cabinId", cabinId)
    .lte("startDate", dates.endDate)
    .gte("endDate", dates.startDate);

  if (error) {
    console.error(error);
    return {
      available: false,
      reason: "Impossible de vérifier les disponibilités pour le moment.",
    };
  }

  const conflicts = (data || []).filter(
    (booking) =>
      booking.status !== "cancelled" && booking.id !== ignoreBookingId
  );

  return {
    cabinId,
    cabinName: cabin.name,
    startDate: dates.startDate,
    endDate: dates.endDate,
    numNights: dates.numNights,
    available: conflicts.length === 0,
    conflicts: conflicts.map((booking) => ({
      from: format(new Date(booking.startDate), "yyyy-MM-dd"),
      to: format(new Date(booking.endDate), "yyyy-MM-dd"),
    })),
    message:
      conflicts.length === 0
        ? `Disponible du ${dateFr(dates.startDate)} au ${dateFr(
            dates.endDate
          )} (${dates.numNights} nuits).`
        : `Indisponible : ${conflicts.length} réservation(s) chevauche(nt) ces dates.`,
  };
}

export async function checkAllCabins({ startDate, endDate }) {
  const dates = normalizeDates(startDate, endDate);
  if (dates.error) return { error: dates.error };

  const { data, error } = await supabase
    .from("cabins")
    .select("id, name, maxCapacity, regularPrice, discount")
    .order("id");

  if (error) {
    console.error(error);
    return { error: "Impossible de charger les cabanes pour le moment." };
  }

  const results = await Promise.all(
    (data || []).map(async (cabin) => {
      const availability = await checkAvailability({
        cabinId: cabin.id,
        startDate: dates.startDate,
        endDate: dates.endDate,
      });

      return {
        cabinId: cabin.id,
        name: cabin.name,
        maxCapacity: cabin.maxCapacity,
        pricePerNight: cabin.regularPrice - cabin.discount,
        available: Boolean(availability.available),
        conflicts: availability.conflicts || [],
      };
    })
  );

  return {
    startDate: dates.startDate,
    endDate: dates.endDate,
    numNights: dates.numNights,
    availableCabins: results.filter((item) => item.available).map((i) => i.name),
    cabins: results,
  };
}

export async function getMyReservations() {  const session = await safeSession();

  if (!session?.user?.guestId) {
    return {
      authenticated: false,
      message:
        "Le client n’est pas connecté. Pour consulter ou gérer ses réservations, il doit se connecter via /login.",
    };
  }

  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, startDate, endDate, numNights, numGuests, totalPrice, extrasPrice, isPaid, status, hasBreakfast, observations, cabins(name, image)"
    )
    .eq("guestId", session.user.guestId)
    .order("startDate");

  if (error) {
    console.error(error);
    return { authenticated: true, error: "Réservations illisibles." };
  }

  return {
    authenticated: true,
    guestName: session.user.name || null,
    reservations: (data || []).map((booking) => ({
      id: booking.id,
      cabin: booking.cabins?.name || "Cabane",
      startDate: format(new Date(booking.startDate), "yyyy-MM-dd"),
      endDate: format(new Date(booking.endDate), "yyyy-MM-dd"),
      startDateLabel: dateFr(booking.startDate),
      endDateLabel: dateFr(booking.endDate),
      numNights: booking.numNights,
      numGuests: booking.numGuests,
      totalPrice: booking.totalPrice,
      isPaid: booking.isPaid,
      status: booking.status,
      hasBreakfast: booking.hasBreakfast,
      isPast: isPast(new Date(booking.endDate)),
      observations: booking.observations || "",
    })),
  };
}

export async function estimatePrice({
  cabinId,
  numNights,
  numGuests = 1,
  breakfast = false,
  babysittingNights = 0,
  transfer = false,
}) {
  const cabin = await getCabinById(cabinId);
  if (!cabin) return { error: "Cabane introuvable." };

  const settings = await getSettingsValues();
  const nights = Math.max(0, Number(numNights) || 0);
  const guests = Math.min(
    cabin.maxCapacity,
    Math.max(1, Number(numGuests) || 1)
  );
  const sittingNights = Math.min(
    nights,
    Math.max(0, Number(babysittingNights) || 0)
  );

  const nightlyRate = cabin.regularPrice - cabin.discount;
  const cabinPrice = nightlyRate * nights;
  const breakfastTotal = breakfast
    ? settings.breakfastPrice * guests * nights
    : 0;
  const babysittingTotal = settings.babySitterPrice * sittingNights;
  const transferTotal = transfer ? settings.transportVip : 0;
  const extrasPrice = breakfastTotal + babysittingTotal + transferTotal;

  return {
    cabin: cabin.name,
    nightlyRate,
    nights,
    guests,
    breakdown: {
      cabin: money(cabinPrice),
      breakfast: money(breakfastTotal),
      babysitting: money(babysittingTotal),
      transfer: money(transferTotal),
      extras: money(extrasPrice),
      total: money(cabinPrice + extrasPrice),
    },
    total: cabinPrice + extrasPrice,
    note: "Le paiement s’effectue uniquement depuis la page de réservation sécurisée (Stripe), jamais dans le chat.",
  };
}

export async function createReservation({
  cabinId,
  startDate,
  endDate,
  numGuests,
  observations = "",
  breakfast = false,
  babysittingNights = 0,
  transfer = false,
}) {
  const session = await safeSession();

  if (!session?.user?.guestId) {
    return {
      success: false,
      authRequired: true,
      message:
        "Le client doit être connecté pour réserver. Propose-lui de se connecter via /login, puis de réessayer.",
    };
  }

  const cabin = await getCabinById(cabinId);
  if (!cabin) return { success: false, message: "Cabane introuvable." };

  const dates = normalizeDates(startDate, endDate);
  if (dates.error) return { success: false, message: dates.error };

  const settings = await getSettingsValues();

  if (dates.numNights < settings.minBookingLength) {
    return {
      success: false,
      message: `Le séjour minimum est de ${settings.minBookingLength} nuits.`,
    };
  }

  if (dates.numNights > settings.maxBookingLength) {
    return {
      success: false,
      message: `Le séjour maximum est de ${settings.maxBookingLength} nuits.`,
    };
  }

  const guests = Number(numGuests);
  if (!guests || guests < 1 || guests > cabin.maxCapacity) {
    return {
      success: false,
      message: `Cette cabane accueille entre 1 et ${cabin.maxCapacity} voyageurs.`,
    };
  }

  const availability = await checkAvailability({
    cabinId,
    startDate: dates.startDate,
    endDate: dates.endDate,
  });

  if (!availability.available) {
    return {
      success: false,
      message: availability.message || availability.reason,
      conflicts: availability.conflicts,
    };
  }

  const nightlyRate = cabin.regularPrice - cabin.discount;
  const cabinPrice = nightlyRate * dates.numNights;
  const sittingNights = Math.min(
    dates.numNights,
    Math.max(0, Number(babysittingNights) || 0)
  );
  const extrasPrice =
    (breakfast ? settings.breakfastPrice * guests * dates.numNights : 0) +
    settings.babySitterPrice * sittingNights +
    (transfer ? settings.transportVip : 0);

  const serviceNotes = [
    breakfast ? "Petit-déjeuner" : null,
    sittingNights > 0 ? `Baby-sitting ${sittingNights} nuit(s)` : null,
    transfer ? "Transfert VIP" : null,
  ]
    .filter(Boolean)
    .join(", ");

  const cleanObservations = [
    String(observations || "").slice(0, 700),
    serviceNotes ? `Services : ${serviceNotes}` : null,
  ]
    .filter(Boolean)
    .join("\n")
    .slice(0, 1000);

  const { data, error } = await supabase
    .from("bookings")
    .insert([
      {
        startDate: dates.startDate,
        endDate: dates.endDate,
        numNights: dates.numNights,
        numGuests: guests,
        cabinPrice,
        extrasPrice,
        totalPrice: cabinPrice + extrasPrice,
        guestId: session.user.guestId,
        cabinId,
        observations: cleanObservations,
        status: "unconfirmed",
        hasBreakfast: Boolean(breakfast),
        babysittingNights: sittingNights,
        transfer: Boolean(transfer),
        isPaid: false,
      },
    ])
    .select("id")
    .single();

  if (error) {
    console.error(error);
    return {
      success: false,
      message: "La réservation n’a pas pu être enregistrée.",
    };
  }

  try {
    revalidatePath(`/cabins/${cabinId}`);
    revalidatePath("/account/reservations");
  } catch {
    // revalidation best-effort
  }

  return {
    success: true,
    bookingId: data.id,
    cabin: cabin.name,
    startDate: dates.startDate,
    endDate: dates.endDate,
    numNights: dates.numNights,
    numGuests: guests,
    totalPrice: cabinPrice + extrasPrice,
    isPaid: false,
    paymentUrl: "/account/reservations",
    message: `Réservation #${data.id} créée pour ${cabin.name} du ${dateFr(
      dates.startDate
    )} au ${dateFr(dates.endDate)} (${dates.numNights} nuits, ${guests} voyageur${
      guests > 1 ? "s" : ""
    }). Total : ${money(cabinPrice + extrasPrice)}. Le paiement se fait depuis « Mes réservations ».`,
  };
}

export async function updateReservation({
  bookingId,
  startDate = null,
  endDate = null,
  numGuests,
  observations,
}) {
  const session = await safeSession();
  if (!session?.user?.guestId) {
    return {
      success: false,
      authRequired: true,
      message: "Connexion requise pour modifier une réservation (/login).",
    };
  }

  const { data: booking, error: readError } = await supabase
    .from("bookings")
    .select(
      "id, guestId, startDate, endDate, numNights, numGuests, cabinId, cabinPrice, extrasPrice, totalPrice, isPaid, hasBreakfast, babysittingNights, transfer, cabins(name, maxCapacity, regularPrice, discount)"
    )
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId)
    .single();

  if (readError || !booking) {
    return { success: false, message: "Réservation introuvable." };
  }

  if (isPast(new Date(booking.startDate))) {
    return {
      success: false,
      message: "Cette réservation est passée et ne peut plus être modifiée.",
    };
  }

  const updates = {};
  const settings = await getSettingsValues();
  const maxCapacity = booking.cabins?.maxCapacity ?? 10;
  const wantsDates = Boolean(startDate || endDate);

  const wantsGuests = numGuests !== undefined && numGuests !== null;

  if (booking.isPaid && (wantsDates || wantsGuests)) {
    return {
      success: false,
      message:
        "Cette réservation est déjà payée : seules les demandes particulières peuvent encore être modifiées. Contactez-nous pour changer les dates ou le nombre de voyageurs.",
    };
  }

  let newGuests = wantsGuests ? Number(numGuests) : Number(booking.numGuests);

  if (!newGuests || newGuests < 1 || newGuests > maxCapacity) {
    return {
      success: false,
      message: `Le nombre de voyageurs doit être entre 1 et ${maxCapacity}.`,
    };
  }

  if (wantsGuests) {
    updates.numGuests = newGuests;
  }

  let newStart = format(new Date(booking.startDate), "yyyy-MM-dd");
  let newEnd = format(new Date(booking.endDate), "yyyy-MM-dd");
  let newNights = Number(booking.numNights) || 1;

  if (wantsDates) {
    const nextStart = startDate || newStart;
    const nextEnd = endDate || newEnd;
    const dates = normalizeDates(nextStart, nextEnd);

    if (dates.error) return { success: false, message: dates.error };

    if (dates.numNights < settings.minBookingLength) {
      return {
        success: false,
        message: `Le séjour minimum est de ${settings.minBookingLength} nuits.`,
      };
    }

    if (dates.numNights > settings.maxBookingLength) {
      return {
        success: false,
        message: `Le séjour maximum est de ${settings.maxBookingLength} nuits.`,
      };
    }

    const availability = await checkAvailability({
      cabinId: booking.cabinId,
      startDate: dates.startDate,
      endDate: dates.endDate,
      ignoreBookingId: booking.id,
    });

    if (!availability.available) {
      return {
        success: false,
        message:
          availability.message ||
          availability.reason ||
          "Ces nouvelles dates ne sont pas disponibles.",
        conflicts: availability.conflicts,
      };
    }

    newStart = dates.startDate;
    newEnd = dates.endDate;
    newNights = dates.numNights;

    updates.startDate = newStart;
    updates.endDate = newEnd;
    updates.numNights = newNights;
  }

  if (typeof observations === "string") {
    updates.observations = observations.slice(0, 1000);
  }

  if (Object.keys(updates).length === 0) {
    return { success: false, message: "Aucune modification fournie." };
  }

  if (wantsDates || updates.numGuests) {
    const nightlyRate =
      (booking.cabins?.regularPrice ?? 0) - (booking.cabins?.discount ?? 0);
    const sittingNights = Math.min(
      newNights,
      Math.max(0, Number(booking.babysittingNights) || 0)
    );
    const newBreakfast = booking.hasBreakfast
      ? settings.breakfastPrice * newGuests * newNights
      : 0;
    const babysittingTotal = settings.babySitterPrice * sittingNights;
    const transferTotal = booking.transfer ? settings.transportVip : 0;
    const cabinPrice = nightlyRate * newNights;
    const extrasPrice = newBreakfast + babysittingTotal + transferTotal;

    updates.cabinPrice = cabinPrice;
    updates.extrasPrice = extrasPrice;
    updates.totalPrice = cabinPrice + extrasPrice;
    updates.hasBreakfast = Boolean(booking.hasBreakfast);
    updates.babysittingNights = sittingNights;
  }

  const { error } = await supabase
    .from("bookings")
    .update(updates)
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId);

  if (error) {
    console.error(error);
    return { success: false, message: "La modification a échoué." };
  }

  try {
    revalidatePath("/account/reservations");
  } catch {
    // best-effort
  }

  const parts = [];
  if (wantsDates) {
    parts.push(
      `nouvelles dates du ${dateFr(newStart)} au ${dateFr(newEnd)} (${newNights} nuits)`
    );
  }
  if (updates.numGuests) parts.push(`${newGuests} voyageur(s)`);
  if (updates.totalPrice) parts.push(`nouveau total ${money(updates.totalPrice)}`);

  return {
    success: true,
    bookingId,
    startDate: newStart,
    endDate: newEnd,
    numNights: newNights,
    numGuests: newGuests,
    totalPrice: updates.totalPrice ?? booking.totalPrice,
    isPaid: booking.isPaid,
    message: `Réservation #${bookingId} mise à jour${
      parts.length ? ` : ${parts.join(", ")}` : ""
    }.`,
  };
}

export async function cancelReservation({ bookingId }) {
  const session = await safeSession();
  if (!session?.user?.guestId) {
    return {
      success: false,
      authRequired: true,
      message: "Connexion requise pour annuler une réservation (/login).",
    };
  }

  const { data: booking, error: readError } = await supabase
    .from("bookings")
    .select("id, startDate, cabins(name)")
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId)
    .single();

  if (readError || !booking) {
    return { success: false, message: "Réservation introuvable." };
  }

  if (isPast(new Date(booking.startDate))) {
    return {
      success: false,
      message: "Cette réservation est passée et ne peut plus être annulée.",
    };
  }

  const { error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId);

  if (error) {
    console.error(error);
    return { success: false, message: "L’annulation a échoué." };
  }

  try {
    revalidatePath("/account/reservations");
  } catch {
    // best-effort
  }

  return {
    success: true,
    message: `La réservation #${bookingId} (${
      booking.cabins?.name || "cabane"
    }) a été annulée.`,
  };
}
