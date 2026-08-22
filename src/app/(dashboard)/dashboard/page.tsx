import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data!.claims;

  const [
    { count: myIdeasCount },
    { count: matchesCount },
    { count: interestedCount },
    { count: unreadMessagesCount },
  ] = await Promise.all([
    supabase
      .from("startups")
      .select("*", { count: "exact", head: true })
      .eq("founder_id", user.sub),
    supabase
      .from("matches")
      .select("*", { count: "exact", head: true })
      .or(`builder_id.eq.${user.sub},founder_id.eq.${user.sub}`),
    supabase
      .from("interests")
      .select("*", { count: "exact", head: true })
      .eq("profile_id", user.sub)
      .eq("status", "interested"),
    supabase
      .from("messages")
      .select("*", { count: "exact", head: true })
      .eq("is_read", false)
      .neq("sender_id", user.sub),
  ]);

  const stats = [
    { label: "My Ideas", value: myIdeasCount ?? 0 },
    { label: "Matches", value: matchesCount ?? 0 },
    { label: "Interested", value: interestedCount ?? 0 },
    { label: "Unread Messages", value: unreadMessagesCount ?? 0 },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Dashboard</h1>
      <p className="mt-1 text-sm text-ink-soft">סקירה מהירה של המצב שלך ב-deFounder.ai</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <p className="text-sm text-ink-soft">{stat.label}</p>
            <p className="mt-2 font-display text-3xl font-bold text-ink">{stat.value}</p>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <h2 className="font-display text-lg font-semibold text-ink">Recommended for you</h2>
        <Card className="mt-3 flex flex-col items-center justify-center gap-2 py-12 text-center">
          <p className="text-sm text-ink-soft">
            עוד לא פרסמתם מיזם או סימנתם תחומי עניין — ברגע שתעשו את זה, ההמלצות שלכם יופיעו
            כאן.
          </p>
        </Card>
      </div>
    </div>
  );
}
