import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/_lib/auth";
import { supabase } from "@/app/_lib/supabase";
import { getStripe, STRIPE_CURRENCY } from "@/app/_lib/payment-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    const guestId = (session?.user as { guestId?: number | string } | undefined)
      ?.guestId;
    if (!guestId) {
      return NextResponse.json(
        { error: "Authentification requise." },
        { status: 401 }
      );
    }

    let payload: { bookingId?: unknown };
    try {
      payload = await request.json();
    } catch {
      return NextResponse.json({ error: "Requête invalide." }, { status: 400 });
    }

    const bookingId = Number(payload?.bookingId);
    if (!Number.isInteger(bookingId) || bookingId <= 0) {
      return NextResponse.json(
        { error: "Identifiant de réservation invalide." },
        { status: 400 }
      );
    }

    const { data: booking, error: readError } = await supabase
      .from("bookings")
      .select("id, guestId, totalPrice, isPaid, paymentIntentId")
      .eq("id", bookingId)
      .eq("guestId", guestId)
      .single();

    if (readError || !booking) {
      return NextResponse.json(
        { error: "Réservation introuvable." },
        { status: 404 }
      );
    }

    if (booking.isPaid) {
      return NextResponse.json(
        { error: "Cette réservation est déjà payée." },
        { status: 409 }
      );
    }

    const amount = Math.round(Number(booking.totalPrice) * 100);
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json(
        { error: "Montant de réservation invalide." },
        { status: 400 }
      );
    }

    const stripe = getStripe();
    let clientSecret: string | null = null;
    let paymentIntentId: string | null = null;

    // Réutilise un PaymentIntent en cours si le montant et la devise concordent.
    if (booking.paymentIntentId) {
      try {
        const existing = await stripe.paymentIntents.retrieve(
          booking.paymentIntentId
        );
        if (
          existing.status !== "canceled" &&
          existing.status !== "succeeded" &&
          existing.amount === amount &&
          existing.currency === STRIPE_CURRENCY
        ) {
          clientSecret = existing.client_secret;
          paymentIntentId = existing.id;
        }
      } catch {
        // PaymentIntent introuvable : on en crée un nouveau ci-dessous.
      }
    }

    if (!clientSecret) {
      const paymentIntent = await stripe.paymentIntents.create({
        amount,
        currency: STRIPE_CURRENCY,
        automatic_payment_methods: { enabled: true },
        metadata: {
          bookingId: String(booking.id),
          guestId: String(booking.guestId),
        },
        receipt_email: (session.user as { email?: string | null } | undefined)?.email || undefined,
      });
      clientSecret = paymentIntent.client_secret;
      paymentIntentId = paymentIntent.id;
    }

    if (!clientSecret || !paymentIntentId) {
      throw new Error("Stripe n'a pas renvoyé de clientSecret.");
    }

    const { error: updateError } = await supabase
      .from("bookings")
      .update({ paymentIntentId })
      .eq("id", booking.id)
      .eq("guestId", guestId);

    if (updateError) {
      console.error("PaymentIntent tracking update error:", updateError);
    }

    return NextResponse.json({
      clientSecret,
      amount: Number(booking.totalPrice),
      currency: STRIPE_CURRENCY,
      bookingId: booking.id,
    });
  } catch (error) {
    console.error("Create payment intent error:", error);
    return NextResponse.json(
      { error: "Impossible de préparer le paiement pour le moment." },
      { status: 500 }
    );
  }
}
