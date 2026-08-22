import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

// Next.js 16 renamed middleware.ts → proxy.ts (same request-interception
// role, runs on the Node.js runtime, clearer name). If you're coming from
// an older tutorial that says middleware.ts, this is the same thing.
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Run on every route except static assets and image files, so auth
     * cookies stay fresh without paying the cost on every asset request.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
