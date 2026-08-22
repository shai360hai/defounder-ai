import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function MyIdeasPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data!.claims;

  const { data: startups } = await supabase
    .from("startups")
    .select("id, name, tagline, stage, is_published")
    .eq("founder_id", user.sub)
    .order("created_at", { ascending: false });

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">My Ideas</h1>
      <p className="mt-1 text-sm text-ink-soft">המיזמים שפרסמתם</p>

      {!startups || startups.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-sm text-ink-soft">עדיין לא פרסמתם מיזם.</p>
          <p className="text-xs text-ink-soft">
            טופס יצירת רעיון (AI Idea Builder, spec section 13) הוא השלב הבא בבנייה.
          </p>
        </Card>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {startups.map((s) => (
            <Card key={s.id}>
              <p className="font-display text-lg font-semibold text-ink">{s.name}</p>
              {s.tagline && <p className="mt-1 text-sm text-ink-soft">{s.tagline}</p>}
              <p className="mt-3 text-xs text-ink-soft">
                {s.stage} · {s.is_published ? "מפורסם" : "טיוטה"}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
