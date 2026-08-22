import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function NotificationsPage() {
  const supabase = await createClient();
  const { data: notifications } = await supabase
    .from("notifications")
    .select("id, content, is_read, created_at")
    .order("created_at", { ascending: false })
    .limit(30);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Notifications</h1>
      <p className="mt-1 text-sm text-ink-soft">עדכונים על התעניינות, matches והודעות</p>

      {!notifications || notifications.length === 0 ? (
        <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
          <p className="text-sm text-ink-soft">אין עדיין התראות.</p>
        </Card>
      ) : (
        <div className="mt-6 flex flex-col gap-2">
          {notifications.map((n) => (
            <Card key={n.id} className={n.is_read ? "opacity-60" : undefined}>
              <p className="text-sm text-ink">{n.content}</p>
              <p className="mt-1 text-xs text-ink-soft">
                {new Date(n.created_at).toLocaleDateString("he-IL")}
              </p>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
