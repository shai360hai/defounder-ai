import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function DiscoverPage() {
  const supabase = await createClient();
  const { data: startups } = await supabase
    .from("startups")
    .select("id, name, tagline, category, stage, location")
    .eq("is_published", true)
    .order("created_at", { ascending: false })
    .limit(20);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Discover</h1>
      <p className="mt-1 text-sm text-ink-soft">מיזמים שמחפשים אנשים כמוך</p>

      {!startups || startups.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-sm text-ink-soft">
            אין עדיין מיזמים מפורסמים. ברגע שיזמים יפרסמו רעיונות, הם יופיעו כאן.
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {startups.map((s) => (
            <Card key={s.id}>
              <p className="font-display text-lg font-semibold text-ink">{s.name}</p>
              {s.tagline && <p className="mt-1 text-sm text-ink-soft">{s.tagline}</p>}
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-ink-soft">
                {s.category && (
                  <span className="rounded-full bg-ink/5 px-2 py-1">{s.category}</span>
                )}
                <span className="rounded-full bg-ink/5 px-2 py-1">{s.stage}</span>
                {s.location && (
                  <span className="rounded-full bg-ink/5 px-2 py-1">{s.location}</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
