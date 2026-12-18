import { createClient } from "@supabase/supabase-js";

// Client réservé au serveur (Server Components, Server Actions, routes API).
// La clé service_role contourne la RLS : elle ne doit JAMAIS être préfixée
// NEXT_PUBLIC_ ni importée depuis un composant client.
if (typeof window !== "undefined") {
  throw new Error(
    "Le client Supabase administrateur ne peut être utilisé que côté serveur."
  );
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error(
    "NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis côté serveur."
  );
}

export const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});
