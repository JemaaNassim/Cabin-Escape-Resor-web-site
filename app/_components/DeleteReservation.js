"use client";

import { TrashIcon } from "@heroicons/react/24/solid";
import { useTransition } from "react";
import SpinnerMini from "./SpinnerMini";

function DeleteReservation({ bookingId, onDelete }) {
  const [isPending, startTransition] = useTransition();

  function handleDelete() {
    if (confirm("Supprimer définitivement cette réservation ?"))
      startTransition(() => onDelete(bookingId));
  }

  return (
    <button
      onClick={handleDelete}
      className="group flex flex-1 items-center justify-center gap-2 border-r border-white/10 px-3 py-3 text-[0.62rem] font-bold uppercase tracking-[0.08em] text-primary-300 transition-colors hover:bg-rose-500 hover:text-white sm:border-b sm:border-r-0"
    >
      {!isPending ? (
        <>
          <TrashIcon className="h-4 w-4 text-primary-500 group-hover:text-white" />
          Supprimer
        </>
      ) : (
        <span className="mx-auto py-0.5">
          <SpinnerMini />
        </span>
      )}
    </button>
  );
}

export default DeleteReservation;
