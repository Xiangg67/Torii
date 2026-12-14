import type { Metadata } from "next";
import { AccountPanel } from "@/components/account/AccountPanel";
import { ProgressTransfer } from "@/components/account/ProgressTransfer";
import { PageHeader } from "@/components/PageHeader";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage() {
  return (
    <ThemeScope theme="home">
      <PageHeader theme="home" width="max-w-xl" eyebrow="Torii · Account" title="Your Account" />
      <div className="mx-auto max-w-xl px-4 py-6 sm:px-0">
        <AccountPanel progress={<ProgressTransfer />} />
      </div>
    </ThemeScope>
  );
}
