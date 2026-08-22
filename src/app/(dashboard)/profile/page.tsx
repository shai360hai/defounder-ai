import { createClient } from "@/lib/supabase/server";
import { Card } from "@/components/ui/Card";

const USER_TYPE_LABEL: Record<string, string> = {
  founder: "יזם/ית",
  builder: "Builder",
  both: "יזם/ית + Builder",
};

export default async function ProfilePage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data!.claims;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, bio, location, user_type, linkedin_url, github_url, website_url")
    .eq("id", user.sub)
    .single();

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Profile</h1>
      <p className="mt-1 text-sm text-ink-soft">כך אחרים יראו אתכם ב-marketplace</p>

      <Card className="mt-6">
        <p className="font-display text-xl font-semibold text-ink">
          {profile?.full_name ?? "השם שלכם"}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          {profile?.user_type ? USER_TYPE_LABEL[profile.user_type] : ""}
          {profile?.location ? ` · ${profile.location}` : ""}
        </p>
        {profile?.bio ? (
          <p className="mt-4 text-sm text-ink">{profile.bio}</p>
        ) : (
          <p className="mt-4 text-xs text-ink-soft">עדיין לא נוסף תיאור אישי (Bio).</p>
        )}

        {(profile?.linkedin_url || profile?.github_url || profile?.website_url) && (
          <div className="mt-4 flex flex-wrap gap-3 text-xs text-spark">
            {profile.linkedin_url && <span>{profile.linkedin_url}</span>}
            {profile.github_url && <span>{profile.github_url}</span>}
            {profile.website_url && <span>{profile.website_url}</span>}
          </div>
        )}
      </Card>

      <p className="mt-4 text-xs text-ink-soft">
        טופס עריכת פרופיל וכישורים (spec section 5) הוא השלב הבא בבנייה.
      </p>
    </div>
  );
}
