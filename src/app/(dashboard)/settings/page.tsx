import { Card } from "@/components/ui/Card";

export default function SettingsPage() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink">Settings</h1>
      <p className="mt-1 text-sm text-ink-soft">התראות, פרטיות וניהול חשבון</p>

      <Card className="mt-6 flex flex-col items-center justify-center gap-2 py-16 text-center">
        <p className="text-sm text-ink-soft">אין עדיין הגדרות לניהול.</p>
      </Card>
    </div>
  );
}
