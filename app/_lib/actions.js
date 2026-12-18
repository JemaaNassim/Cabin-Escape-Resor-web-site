"use server";

import { auth, signIn, signOut } from "./auth";
import { supabase } from "./supabase";
import {
  BookingValidationError,
  createBookingForGuest,
  recomputeExistingBooking,
} from "./booking-service";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export async function updateGuest(formData) {
  const session = await auth();
  if (!session) throw new Error("You must be logged in");

  const nationalID = String(formData.get("nationalID") || "");
  const nationalityRaw = String(formData.get("nationality") || "");
  const [nationality, countryFlag] = nationalityRaw.split("%");

  if (!/^[a-zA-Z0-9]{6,12}$/.test(nationalID))
    throw new Error("Please provide a valid national ID");

  const updateData = { nationality, countryFlag, nationalID };

  const { error } = await supabase
    .from("guests")
    .update(updateData)
    .eq("id", session.user.guestId);

  if (error) throw new Error("Guest could not be updated");

  revalidatePath("/account/profile");
}

export async function createBooking(bookingData, formData) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  // Toutes les valeurs de prix / durée sont ignorées : le serveur recalcule
  // le devis complet à partir de la cabane, des dates et des paramètres.
  let booking;
  try {
    booking = await createBookingForGuest({
      guestId: session.user.guestId,
      cabinId: bookingData?.cabinId,
      startDate: bookingData?.startDate,
      endDate: bookingData?.endDate,
      numGuests: formData.get("numGuests"),
      hasBreakfast: formData.get("hasBreakfast") === "on",
      babysittingNights: formData.get("babysittingNights") || 0,
      transfer: formData.get("transfer") === "on",
      observations: String(formData.get("observations") || "").slice(0, 700),
    });
  } catch (error) {
    if (error instanceof BookingValidationError) throw new Error(error.message);
    console.error("createBooking error:", error);
    throw new Error("Booking could not be created");
  }

  revalidatePath(`/cabins/${booking.cabinId}`);

  redirect("/cabins/thankyou");
}

export async function deleteBooking(bookingId) {
  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  const id = Number(bookingId);
  if (!Number.isInteger(id) || id <= 0) throw new Error("Invalid booking");

  // Suppression filtrée par le guestId de la session : aucune lecture préalable
  // de toutes les réservations n'est nécessaire.
  const { data, error } = await supabase
    .from("bookings")
    .delete()
    .eq("id", id)
    .eq("guestId", session.user.guestId)
    .select("id");

  if (error) throw new Error("Booking could not be deleted");
  if (!data?.length) throw new Error("You are not allowed to delete this booking");

  revalidatePath("/account/reservations");
}

export async function updateBooking(formData) {
  const bookingId = Number(formData.get("bookingId"));
  if (!Number.isInteger(bookingId) || bookingId <= 0) {
    throw new Error("Invalid booking");
  }

  const session = await auth();
  if (!session?.user?.guestId) throw new Error("You must be logged in");

  // 1) Lecture de la réservation et vérification de propriété côté serveur
  const { data: booking, error: readError } = await supabase
    .from("bookings")
    .select(
      "id, guestId, cabinId, startDate, endDate, numNights, numGuests, hasBreakfast, babysittingNights, transfer, isPaid"
    )
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId)
    .single();

  if (readError || !booking) {
    throw new Error("You are not allowed to update this booking");
  }

  if (booking.isPaid) {
    throw new Error("Une réservation déjà payée ne peut plus être modifiée.");
  }

  // 2) Validation + recalcul serveur des prestations
  let recalculated;
  try {
    recalculated = await recomputeExistingBooking(booking, {
      numGuests: formData.get("numGuests"),
    });
  } catch (error) {
    if (error instanceof BookingValidationError) throw new Error(error.message);
    throw error;
  }

  const updateData = {
    numGuests: recalculated.numGuests,
    cabinPrice: recalculated.cabinPrice,
    extrasPrice: recalculated.extrasPrice,
    totalPrice: recalculated.totalPrice,
    observations: String(formData.get("observations") || "").slice(0, 1000),
  };

  // 3) Mutation
  const { error } = await supabase
    .from("bookings")
    .update(updateData)
    .eq("id", bookingId)
    .eq("guestId", session.user.guestId)
    .select("id")
    .single();

  if (error) throw new Error("Booking could not be updated");

  // 4) Revalidation puis redirection
  revalidatePath(`/account/reservations/edit/${bookingId}`);
  revalidatePath("/account/reservations");

  redirect("/account/reservations");
}

export async function signInAction() {
  await signIn("google", { redirectTo: "/account" });
}

export async function signOutAction() {
  await signOut({ redirectTo: "/" });
}
