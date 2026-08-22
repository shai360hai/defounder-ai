import { SignupForm } from "@/components/auth/SignupForm";
import type { UserType } from "@/types/database.types";

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const { as } = await searchParams;
  const initialUserType: UserType =
    as === "builder" ? "builder" : as === "both" ? "both" : "founder";

  return <SignupForm initialUserType={initialUserType} />;
}
