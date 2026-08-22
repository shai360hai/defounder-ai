export function ConnectingCards() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-md" aria-hidden="true">
      <div
        className="absolute top-[10%] left-[6%] w-[64%] rounded-2xl border border-line bg-white p-5 shadow-xl shadow-ink/10"
        style={{
          animation: "df-drift-in-start 900ms cubic-bezier(0.16,1,0.3,1) both",
          transform: "rotate(-4deg)",
        }}
      >
        <p className="font-display text-xs font-semibold tracking-wide text-spark">
          רעיון חדש
        </p>
        <p className="mt-2 font-display text-lg leading-snug font-semibold text-ink">
          אפליקציה שמחברת בין בעלי רכבים למוסכים
        </p>
        <p className="mt-3 text-xs text-ink-soft">Prototype · AI · Automotive</p>
      </div>

      <div
        className="absolute right-[6%] bottom-[10%] w-[64%] rounded-2xl border border-line bg-white p-5 shadow-xl shadow-ink/10"
        style={{
          animation: "df-drift-in-end 900ms 150ms cubic-bezier(0.16,1,0.3,1) both",
          transform: "rotate(3deg)",
        }}
      >
        <p className="font-display text-xs font-semibold tracking-wide text-match">
          Builder
        </p>
        <p className="mt-2 font-display text-lg leading-snug font-semibold text-ink">
          נועה כהן — Full Stack + AI
        </p>
        <p className="mt-3 text-xs text-ink-soft">מחפשת מיזם ראשון להצטרף אליו</p>
      </div>

      <div
        className="absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-spark"
        style={{ animation: "df-spark-pulse 1.8s ease-in-out 1.1s infinite" }}
      />
    </div>
  );
}
