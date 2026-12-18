import { NextRequest, NextResponse } from "next/server";
import { getStripe, confirmBookingPayment } from "@/app/_lib/payment-service";
import { supabase } from "@/app/_lib/supabase";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  const signature = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!signature || !webhookSecret) {
    console.error("Stripe webhook: signature ou secret manquant.");
    return NextResponse.json(
      { error: "Webhook non configuré." },
      { status: 500 }
    );
  }

  const rawBody = await request.text();
  let event;

  try {
    event = getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      webhookSecret
    );
  } catch (error) {
    console.error("Stripe webhook signature invalide:", error?.message);
    return NextResponse.json({ error: "Signature invalide." }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "payment_intent.succeeded": {
        const intent = event.data.object;
        const bookingId = Number(intent.metadata?.bookingId);
        if (Number.isInteger(bookingId) && bookingId > 0) {
          const confirmed = await confirmBookingPayment(intent.id);
          if (!confirmed) {
            console.error("Webhook: réservation non confirmée", bookingId);
          }
        }
        break;
      }

      case "payment_intent.payment_failed": {
        const intent = event.data.object;
        const bookingId = Number(intent.metadata?.bookingId);
        if (Number.isInteger(bookingId) && bookingId > 0) {
          await supabase
            .from("bookings")
            .update({ paymentIntentId: intent.id })
            .eq("id", bookingId)
            .eq("isPaid", false);
        }
        break;
      }

      default:
        break;
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error("Stripe webhook handler error:", error);
    return NextResponse.json(
      { error: "Erreur de traitement du webhook." },
      { status: 500 }
    );
  }
}
