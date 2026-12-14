import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { analyticsToken, contactEmail } from "@/site";
import { ThemeScope } from "@/themes/ThemeScope";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What Torii stores about you, where, and how to take it with you or delete it.",
};

const h2 = "mt-10 text-xl font-semibold";
const link = "text-accent underline-offset-4 hover:underline";

export default function PrivacyPage() {
  return (
    <ThemeScope theme="home">
      <PageHeader theme="home" width="max-w-3xl" eyebrow="Torii · Privacy" title="Privacy" />
      <article className="mx-auto max-w-3xl px-4 py-6 leading-relaxed sm:px-0 [&_li]:mt-2 [&_p]:mt-3 [&_ul]:list-disc [&_ul]:pl-6">
        <p className="text-lg">
          Torii keeps as little about you as it can. You can study without an Account, take your progress with you, and delete it.
        </p>

        <h2 className={h2}>Studying without an Account</h2>
        <p>
          As a Guest, your progress (every Review, each Card&apos;s schedule and your settings) is saved only in this browser, on this
          device. Torii&apos;s server never sees it. Clearing this site&apos;s data in your browser deletes it.
        </p>

        <h2 className={h2}>With an Account</h2>
        <p>An Account keeps your progress safe and the same on every device. Torii stores:</p>
        <ul>
          <li>your email address, and how you signed in (an email link or Google);</li>
          <li>your progress: every Review you make, each Card&apos;s schedule, and your settings.</li>
        </ul>
        <p>
          The first time you sign in, your progress from this browser is added to your Account. Torii uses your email address only to
          sign you in. It sends no newsletters and shares your data with nobody, except the services below that run Torii for it.
        </p>

        <h2 className={h2}>Problem Reports</h2>
        <p>
          When you report a problem, Torii saves your message, the Card or Example Sentence and the page it was about. For an Account,
          it&apos;s linked to your Account. For a Guest, Torii keeps a scrambled code made from your network address and the date, only
          to limit how many reports arrive each day; the address itself isn&apos;t stored. Problem Reports are kept after an Account is
          deleted, without the link to it.
        </p>

        <h2 className={h2}>Services that run Torii</h2>
        <ul>
          <li>
            <strong>Supabase</strong> stores Accounts, synced progress and Problem Reports.
          </li>
          <li>
            <strong>Resend</strong> delivers sign-in emails.
          </li>
          <li>
            <strong>Google</strong>, only if you choose to sign in with Google: it tells Torii your email address.
          </li>
          <li>
            The host that serves the site (Vercel for now, later Cloudflare Pages) keeps short-lived server logs, as every website does.
          </li>
          {analyticsToken && (
            <li>
              <strong>Cloudflare Web Analytics</strong> counts page views. It uses no cookies and doesn&apos;t follow you across other
              sites.
            </li>
          )}
        </ul>

        <h2 className={h2}>Cookies</h2>
        <p>
          Torii sets no advertising or tracking cookies, so there&apos;s no cookie banner. Signing in keeps a session in your
          browser&apos;s storage, and progress is saved in its IndexedDB; both stay on your device.
        </p>

        <h2 className={h2}>Your choices</h2>
        <ul>
          <li>
            <Link href="/account#progress" className={link}>
              Export your progress
            </Link>{" "}
            as a file at any time, and import it again, here or at another address.
          </li>
          <li>
            Delete your Account on the{" "}
            <Link href="/account" className={link}>
              Account page
            </Link>
            . That deletes your Account and all its progress from Torii&apos;s server straight away.
          </li>
          <li>Sign out to remove your progress from a device. It stays in your Account.</li>
        </ul>

        {contactEmail && (
          <>
            <h2 className={h2}>Questions</h2>
            <p>
              Write to{" "}
              <a href={`mailto:${contactEmail}`} className={link}>
                {contactEmail}
              </a>
              .
            </p>
          </>
        )}
      </article>
    </ThemeScope>
  );
}
