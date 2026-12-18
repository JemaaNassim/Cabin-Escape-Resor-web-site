import { getCountries } from "@/app/_lib/data-service";

async function SelectCountry({ defaultCountry, name, id, className }) {
  const countries = await getCountries();
  const flag =
    countries.find((country) => country.name === defaultCountry)?.flag ?? "";

  return (
    <select
      name={name}
      id={id}
      // On encode le pays ET le drapeau dans la valeur, puis on les sépare
      // dans la server action.
      defaultValue={`${defaultCountry}%${flag}`}
      className={className}
    >
      <option value="">Sélectionnez votre pays…</option>
      {countries.map((c) => (
        <option key={c.name} value={`${c.name}%${c.flag}`}>
          {c.name}
        </option>
      ))}
    </select>
  );
}

export default SelectCountry;
