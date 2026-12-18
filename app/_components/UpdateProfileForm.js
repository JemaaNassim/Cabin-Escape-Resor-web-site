"use client";

import { updateGuest } from "../_lib/actions";
import SubmitButton from "./SubmitButton";

function UpdateProfileForm({ guest, children }) {
  const { fullName, email, nationality, nationalID, countryFlag } = guest;

  return (
    <form
      action={updateGuest}
      className="flex max-w-2xl flex-col gap-5 rounded-3xl border border-white/10 bg-primary-900/30 p-6 text-base sm:p-8"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-primary-300">
            Nom complet
          </label>
          <input
            disabled
            defaultValue={fullName}
            name="fullName"
            className="field cursor-not-allowed opacity-60"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-primary-300">
            Adresse e-mail
          </label>
          <input
            disabled
            defaultValue={email}
            name="email"
            className="field cursor-not-allowed opacity-60"
          />
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="nationality" className="text-sm font-medium text-primary-300">
            Pays de résidence
          </label>
          {countryFlag && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={countryFlag}
              alt="Drapeau du pays"
              className="h-4 rounded-sm ring-1 ring-white/20"
            />
          )}
        </div>
        {children}
      </div>

      <div className="space-y-2">
        <label htmlFor="nationalID" className="text-sm font-medium text-primary-300">
          Numéro de pièce d’identité
        </label>
        <input
          defaultValue={nationalID}
          name="nationalID"
          className="field"
          placeholder="6 à 12 caractères alphanumériques"
          required
        />
        <p className="text-xs text-primary-500">
          Passeport ou carte d’identité, sans espaces ni tirets.
        </p>
      </div>

      <div className="flex justify-end border-t border-white/5 pt-5">
        <SubmitButton pendingLabel="Enregistrement…">
          Enregistrer mon profil
        </SubmitButton>
      </div>
    </form>
  );
}

export default UpdateProfileForm;
