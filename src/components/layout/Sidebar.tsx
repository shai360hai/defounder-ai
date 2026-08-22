"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { clsx } from "clsx";
import { createClient } from "@/lib/supabase/client";
import { NAV_ITEMS } from "./nav-items";
import type { Database } from "@/types/database.types";

type ProfileSummary = Pick<
  Database["public"]["Tables"]["profiles"]["Row"],
  "full_name" | "avatar_url" | "user_type"
> | null;

export function Sidebar({ profile }: { profile: ProfileSummary }) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="hidden w-64 shrink-0 flex-col border-l border-line bg-white/60 p-4 md:flex">
      <Link href="/dashboard" className="mb-8 px-2 font-display text-lg font-bold text-ink">
        de<span className="text-spark">Founder</span>.ai
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-spark/10 text-spark"
                  : "text-ink-soft hover:bg-ink/5 hover:text-ink",
              )}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto border-t border-line pt-4">
        <p className="truncate px-2 text-sm font-medium text-ink">
          {profile?.full_name ?? "משתמש/ת"}
        </p>
        <button
          type="button"
          onClick={handleSignOut}
          className="mt-2 w-full rounded-lg px-2 py-2 text-right text-sm text-ink-soft hover:bg-ink/5 hover:text-ink"
        >
          התנתקות
        </button>
      </div>
    </aside>
  );
}
