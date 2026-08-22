import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

export default async function MessagesPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data!.claims;

  const { data: participantRows } = await supabase
    .from("conversation_participants")
    .select("conversation_id")
    .eq("profile_id", user.sub);

  const conversationCount = participantRows?.length ?? 0;

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Messages</h1>
      <p className="mt-1 text-sm text-ink-soft">שיחות שנפתחו לאחר match</p>

      <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm text-ink-soft">
          {conversationCount === 0
            ? "אין עדיין שיחות פתוחות."
            : `יש לכם ${conversationCount} שיחות פתוחות.`}
        </p>
        <p className="text-xs text-ink-soft">
          ממשק הצ׳אט בזמן אמת (spec section 11) הוא השלב הבא בבנייה — הטבלאות כבר מוכנות.
        </p>
      </Card>
    </div>
  );
}
