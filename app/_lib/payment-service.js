import Stripe from "stripe";
import { supabase } from "./supabase";

const stripeSecret = process.env.STRIPE_SECRET_KEY;

export function getStripe() {
  if (!stripeSecret) {
    throw new Error("STRIPE_SECRET_KEY manquante.");
  }
  return new Stripe(stripeSecret);
}

export const STRIPE_CURRENCY = (process.env.STRIPE_CURRENCY || "usd").toLowerCase();

/**
 * Marque une réservation comme payée à partir d'un PaymentIntent Stripe
 * vérifié côté serveur (statut succeeded + metadata.bookingId).
 */
export async function confirmBookingPayment(paymentIntentId) {
  if (!paymentIntentId) return null;

  const stripe = getStripe();
  let intent;
  try {
    intent = await stripe.paymentIntents.retrieve(paymentIntentId);
  } catch (error) {
    console.error("Stripe retrieve error:", error?.message);
    return null;
  }

  if (intent.status !== "succeeded") return null;

  const bookingId = Number(intent.metadata?.bookingId);
  if (!Number.isInteger(bookingId) || bookingId <= 0) return null;

  // Vérification de cohérence : le montant encaissé doit correspondre au total
  // de la réservation enregistrée côté serveur.
  const { data: booking, error: readError } = await supabase
    .from("bookings")
    .select("id, guestId, totalPrice, isPaid, paymentIntentId")
    .eq("id", bookingId)
    .single();

  if (readError || !booking) return null;

  const expectedAmount = Math.round(Number(booking.totalPrice) * 100);
  if (expectedAmount <= 0 || intent.amount !== expectedAmount) {
    console.error("Stripe amount mismatch", {
      bookingId,
      intentAmount: intent.amount,
      expectedAmount,
    });
    return null;
  }

  if (booking.isPaid) return booking;

  const { data: updated, error } = await supabase
    .from("bookings")
    .update({
      isPaid: true,
      status: "confirmed",
      paymentIntentId: intent.id,
    })
    .eq("id", bookingId)
    .select("id, guestId, totalPrice, isPaid, status, paymentIntentId")
    .single();

  if (error) {
    console.error("confirmBookingPayment update error:", error);
    return null;
  }

  return updated;
}
