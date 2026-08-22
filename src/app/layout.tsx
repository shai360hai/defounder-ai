import type { Metadata } from "next";
import { Rubik, Heebo } from "next/font/google";
import "./globals.css";

const rubik = Rubik({
  subsets: ["hebrew", "latin"],
  variable: "--font-rubik",
  weight: ["500", "600", "700", "800"],
});

const heebo = Heebo({
  subsets: ["hebrew", "latin"],
  variable: "--font-heebo",
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  title: "deFounder.ai — יש לך רעיון? בוא נמצא את האנשים שיהפכו אותו למציאות",
  description:
    "deFounder.ai מחברת בין אנשים עם רעיונות לבין אנשים שיודעים לבנות, לפתח ולהוציא אותם לפועל.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="he" dir="rtl" className={`${rubik.variable} ${heebo.variable}`}>
      <body className="font-body antialiased">{children}</body>
    </html>
  );
}
