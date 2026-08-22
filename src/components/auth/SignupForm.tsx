"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card } from "@/components/ui/Card";
import type { UserType } from "@/types/database.types";

const USER_TYPE_OPTIONS: { value: UserType; label: string }[] = [
  { value: "founder", label: "יש לי רעיון" },
  { value: "builder", label: "אני רוצה להצטרף למיזמים" },
  { value: "both", label: "שניהם" },
];

export function SignupForm({ initialUserType }: { initialUserType: UserType }) {
  const router = useRouter();
  const [userType, setUserType] = useState<UserType>(initialUserType);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmationSent, setConfirmationSent] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, user_type: userType },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (error) {
      setError(
        error.message === "User already registered"
          ? "המייל הזה כבר רשום במערכת"
          : "משהו השתבש, נסו שוב",
      );
      setLoading(false);
      return;
    }

    setLoading(false);

    // With email confirmation enabled (the Supabase default), there's no
    // session yet — the user still needs to click the emailed link.
    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setConfirmationSent(true);
    }
  }

  async function handleGoogleSignup() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback` },
    });
  }

  if (confirmationSent) {
    return (
      <Card>
        <h1 className="font-display text-xl font-bold text-ink">כמעט סיימנו</h1>
        <p className="mt-2 text-sm text-ink-soft">
          שלחנו קישור אישור לכתובת {email}. לחצו עליו כדי להשלים את ההרשמה.
        </p>
      </Card>
    );
  }

  return (
    <Card>
      <h1 className="font-display text-2xl font-bold text-ink">הרשמה</h1>
      <p className="mt-1 text-sm text-ink-soft">בואו נמצא את הצוות (או המיזם) הבא שלכם</p>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-ink">מה אני?</legend>
        <div className="mt-2 flex flex-col gap-2">
          {USER_TYPE_OPTIONS.map((opt) => (
            <label
              key={opt.value}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                userType === opt.value
                  ? "border-spark bg-spark/5 text-ink"
                  : "border-line text-ink-soft"
              }`}
            >
              <input
                type="radio"
                name="user_type"
                value={opt.value}
                checked={userType === opt.value}
                onChange={() => setUserType(opt.value)}
                className="accent-spark"
              />
              {opt.label}
            </label>
          ))}
        </div>
      </fieldset>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-4">
        <Input
          placeholder="שם מלא"
          autoComplete="name"
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <Input
          type="email"
          placeholder="אימייל"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <Input
          type="password"
          placeholder="סיסמה (לפחות 6 תווים)"
          autoComplete="new-password"
          minLength={6}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        {error && <p className="text-sm text-spark-dark">{error}</p>}
        <Button type="submit" disabled={loading}>
          {loading ? "יוצר חשבון..." : "יצירת חשבון"}
        </Button>
      </form>

      <div className="my-6 flex items-center gap-3 text-xs text-ink-soft">
        <span className="h-px flex-1 bg-line" />
        או
        <span className="h-px flex-1 bg-line" />
      </div>

      <Button type="button" variant="ghost" onClick={handleGoogleSignup} className="w-full">
        המשך עם Google
      </Button>

      <p className="mt-6 text-center text-sm text-ink-soft">
        כבר יש לך חשבון?{" "}
        <Link href="/login" className="font-medium text-spark">
          התחברות
        </Link>
      </p>
    </Card>
  );
}
