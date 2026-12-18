import Spinner from "@/app/_components/Spinner";

export default function Loading() {
  return (
    <div className="grid items-center justify-center py-20">
      <Spinner />
      <p className="text-sm text-primary-300">Chargement des cabanes…</p>
    </div>
  );
}
