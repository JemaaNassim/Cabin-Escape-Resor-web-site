import Spinner from "@/app/_components/Spinner";

export default function Loading() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <Spinner />
      <p className="text-sm text-primary-400">Chargement en cours…</p>
    </div>
  );
}
