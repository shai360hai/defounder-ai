import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "@/types/database.types";

// Call this inside every Server Component / Server Action / Route Handler
// that needs Supabase — it reads the current request's cookies, so it
// can't be created once and reused across requests.
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Called from a Server Component during rendering, which can't
            // set cookies. Safe to ignore — proxy.ts (src/proxy.ts) already
            // refreshes the session on every request that needs it.
          }
        },
      },
    },
  );
}
