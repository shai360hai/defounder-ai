import Link from "next/link";
import { ConnectingCards } from "./ConnectingCards";

export function Hero() {
  return (
    <section className="mx-auto flex max-w-6xl flex-col items-center gap-12 px-6 pt-20 pb-16 lg:flex-row-reverse lg:gap-8 lg:pt-28">
      <div className="flex-1 text-center lg:text-right">
        <h1 className="font-display text-4xl leading-[1.15] font-bold text-ink sm:text-5xl">
          יש לך רעיון?
          <br />
          בוא נמצא את האנשים שיהפכו אותו למציאות.
        </h1>
        <p className="mx-auto mt-6 max-w-md text-lg text-ink-soft lg:mx-0">
          deFounder.ai מחברת בין אנשים עם רעיונות לבין אנשים שיודעים לבנות,
          לפתח ולהוציא אותם לפועל.
        </p>
        <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
          <Link
            href="/signup?as=founder"
            className="inline-flex items-center justify-center rounded-full bg-spark px-7 py-3.5 text-sm font-semibold text-paper transition-colors hover:bg-spark-dark"
          >
            יש לי רעיון
          </Link>
          <Link
            href="/signup?as=builder"
            className="inline-flex items-center justify-center rounded-full border border-line px-7 py-3.5 text-sm font-semibold text-ink transition-colors hover:border-ink"
          >
            אני רוצה לבנות
          </Link>
        </div>
      </div>

      <div className="flex-1">
        <ConnectingCards />
      </div>
    </section>
  );
}
