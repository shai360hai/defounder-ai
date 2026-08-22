const FOUNDER_STEPS = [
  "הרשמה",
  "יצירת פרופיל",
  "יצירת רעיון",
  "ה-AI משפר את הרעיון",
  "פרסום",
  "קבלת Matches",
  "צ'אט",
  "בחירת צוות",
  "בניית הסטארטאפ",
];

const BUILDER_STEPS = [
  "הרשמה",
  "יצירת פרופיל",
  "בחירת כישורים",
  "גילוי מיזמים",
  "סינון",
  "צפייה במיזם",
  "Interested",
  "Match",
  "צ'אט",
  "הצטרפות לצוות",
];

function FlowCard({
  title,
  accent,
  steps,
}: {
  title: string;
  accent: "spark" | "match";
  steps: string[];
}) {
  return (
    <div className="rounded-2xl border border-line p-6">
      <h3
        className={`font-display text-lg font-semibold ${
          accent === "spark" ? "text-spark" : "text-match"
        }`}
      >
        {title}
      </h3>
      <ol className="mt-4 flex flex-col gap-2">
        {steps.map((step, i) => (
          <li key={step} className="flex items-center gap-3 text-sm text-ink-soft">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                accent === "spark" ? "bg-spark/10 text-spark" : "bg-match/10 text-match"
              }`}
            >
              {i + 1}
            </span>
            {step}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HowItWorks() {
  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <h2 className="text-center font-display text-2xl font-bold text-ink sm:text-3xl">
        משני הכיוונים, אותה מטרה
      </h2>
      <div className="mt-10 grid gap-8 sm:grid-cols-2">
        <FlowCard title="יש לי רעיון" accent="spark" steps={FOUNDER_STEPS} />
        <FlowCard title="אני רוצה לבנות" accent="match" steps={BUILDER_STEPS} />
      </div>
    </section>
  );
}
