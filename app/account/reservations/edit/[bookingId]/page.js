import { notFound } from "next/navigation";
import SubmitButton from "@/app/_components/SubmitButton";
import { auth } from "@/app/_lib/auth";
import { updateBooking } from "@/app/_lib/actions";
import { getBookingForGuest, getCabin } from "@/app/_lib/data-service";

export default async function Page({ params }) {
  const session = await auth();
  if (!session?.user?.guestId) notFound();

  const { bookingId } = params;
  const booking = await getBookingForGuest(bookingId, session.user.guestId);
  if (!booking) notFound();

  const { numGuests, observations, cabinId } = booking;
  const { maxCapacity } = await getCabin(cabinId);

  return (
    <div>
      <h2 className="mb-2 font-display text-2xl font-semibold text-primary-50 sm:text-3xl">
        Modifier la réservation #{bookingId}
      </h2>
      <p className="mb-7 text-sm text-primary-300">
        Ajustez le nombre de voyageurs ou vos demandes particulières. Les dates
        restent inchangées ; le total est recalculé automatiquement côté serveur.
      </p>

      <form
        action={updateBooking}
        className="flex max-w-2xl flex-col gap-5 rounded-3xl border border-white/10 bg-primary-900/30 p-6 text-base sm:p-8"
      >
        <input type="hidden" value={bookingId} name="bookingId" />

        <div className="space-y-2">
          <label htmlFor="numGuests" className="text-sm font-medium text-primary-300">
            Nombre de voyageurs
          </label>
          <select
            name="numGuests"
            id="numGuests"
            defaultValue={numGuests}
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
          <label htmlFor="observations" className="text-sm font-medium text-primary-300">
            Demandes particulières
          </label>
          <textarea
            name="observations"
            id="observations"
            defaultValue={observations}
            rows={4}
            className="field resize-none"
            placeholder="Allergies, animaux, arrivée tardive…"
          />
        </div>

        <div className="flex justify-end border-t border-white/5 pt-5">
          <SubmitButton pendingLabel="Mise à jour…">
            Enregistrer les modifications
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
