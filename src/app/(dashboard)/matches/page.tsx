import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function MatchesPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data!.claims;

  const { data: matches } = await supabase
    .from("matches")
    .select("id, startup_id, score, created_at")
    .or(`builder_id.eq.${user.sub},founder_id.eq.${user.sub}`)
    .order("created_at", { ascending: false });

  const startupIds = matches?.map((m) => m.startup_id) ?? [];
  const { data: startups } = startupIds.length
    ? await supabase.from("startups").select("id, name, tagline").in("id", startupIds)
    : { data: [] as { id: string; name: string; tagline: string | null }[] };

  const startupById = new Map((startups ?? []).map((s) => [s.id, s]));

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Matches</h1>
      <p className="mt-1 text-sm text-ink-soft">חיבורים שאושרו משני הצדדים</p>

      {!matches || matches.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-sm text-ink-soft">
            אין עדיין matches. הם ייווצרו אוטומטית כשבקשת הצטרפות תאושר.
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {matches.map((m) => {
            const startup = startupById.get(m.startup_id);
            return (
              <Card key={m.id}>
                <p className="font-display text-lg font-semibold text-ink">
                  {startup?.name ?? "מיזם"}
                </p>
                {startup?.tagline && (
                  <p className="mt-1 text-sm text-ink-soft">{startup.tagline}</p>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
