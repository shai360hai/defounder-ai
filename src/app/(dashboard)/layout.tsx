import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/layout/Sidebar";
import { MobileNav } from "@/components/layout/MobileNav";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();

  // Defense in depth: src/proxy.ts already redirects unauthenticated
  // visitors away from these routes, but a layout that renders protected
  // data should never rely on that alone (see the comment in
  // src/lib/supabase/proxy.ts about middleware/proxy-bypass CVEs) — so we
  // check again here, server-side, before rendering anything.
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  if (!user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, user_type")
    .eq("id", user.sub)
    .single();

  return (
    <div className="flex min-h-screen bg-paper">
      <Sidebar profile={profile} />
      <div className="flex flex-1 flex-col">
        <MobileNav />
        <main className="flex-1 p-4 md:p-8">{children}</main>
      </div>
    </div>
  );
}
