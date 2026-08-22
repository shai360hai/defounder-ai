import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Sidebar sections from spec section 15 — everything behind the login wall.
const PROTECTED_PREFIXES = [
  "/dashboard",
  "/discover",
  "/my-ideas",
  "/matches",
  "/messages",
  "/notifications",
  "/profile",
  "/settings",
];

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // With Fluid compute / serverless reuse, don't hoist this client into a
  // module-level variable — always create a fresh one per request.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // IMPORTANT: don't add logic between createServerClient() and
  // getClaims() — anything in between can subtly break session refresh.
  // getClaims() validates the JWT locally (WebCrypto + cached JWKS) and is
  // what Supabase currently recommends for gating pages; never trust
  // getSession() here, it doesn't guarantee revalidation.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  const isProtected = PROTECTED_PREFIXES.some((prefix) =>
    request.nextUrl.pathname.startsWith(prefix),
  );

  if (!user && isProtected) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // This proxy-level redirect is a fast UX path, not the only security
  // boundary — src/app/(dashboard)/layout.tsx checks auth again server-side
  // before rendering anything, so a bypassed or misconfigured proxy can't
  // by itself expose protected data (see the Next.js 16 CVE-2025-29927
  // middleware-bypass writeups if you want the full backstory).

  // IMPORTANT: return supabaseResponse as-is. Building a new
  // NextResponse.next() here instead would drop the refreshed auth cookies
  // and silently log users out.
  return supabaseResponse;
}
