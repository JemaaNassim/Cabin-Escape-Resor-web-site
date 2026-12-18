import SelectCountry from "@/app/_components/SelectCountry";
import UpdateProfileForm from "@/app/_components/UpdateProfileForm";
import { auth } from "@/app/_lib/auth";
import { getGuest } from "@/app/_lib/data-service";

export const metadata = {
  title: "Mon profil",
};

export default async function Page() {
  const session = await auth();
  const guest = await getGuest(session.user.email);

  return (
    <div>
      <h2 className="font-display text-2xl font-semibold text-primary-50 sm:text-3xl">
        Mon profil voyageur
      </h2>

      <p className="mt-2 max-w-xl text-sm leading-relaxed text-primary-300">
        Ces informations nous permettent de préparer votre arrivée et de
        fluidifier votre check-in. Elles restent confidentielles.
      </p>

      <div className="mt-7">
        <UpdateProfileForm guest={guest}>
          <SelectCountry
            name="nationality"
            id="nationality"
            className="field"
            defaultCountry={guest.nationality}
          />
        </UpdateProfileForm>
      </div>
    </div>
  );
}
