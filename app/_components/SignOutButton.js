import { ArrowRightOnRectangleIcon } from "@heroicons/react/24/solid";
import { signOutAction } from "../_lib/actions";

function SignOutButton() {
  return (
    <form action={signOutAction}>
      <button className="flex w-full items-center gap-3 whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold text-primary-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300">
        <ArrowRightOnRectangleIcon className="h-4 w-4" />
        <span>Se déconnecter</span>
      </button>
    </form>
  );
}

export default SignOutButton;
