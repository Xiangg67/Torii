import type { Metadata } from "next";
import { AuthCallback } from "@/components/account/AuthCallback";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Signing in", robots: { index: false } };

export default function AuthCallbackPage() {
  return (
    <ThemeScope theme="home">
      <AuthCallback />
    </ThemeScope>
  );
}
