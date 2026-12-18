import { signInAction } from "../_lib/actions";
import Image from "next/image";

function SignInButton() {
  return (
    <form action={signInAction}>
      <button className="inline-flex items-center gap-4 rounded-full border border-white/15 bg-white px-8 py-3.5 text-sm font-semibold text-primary-950 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-primary-50">
        <Image
          src="https://authjs.dev/img/providers/google.svg"
          alt=""
          height="22"
          width="22"
        />
        <span>Continuer avec Google</span>
      </button>
    </form>
  );
}

export default SignInButton;
