import Link from "next/link";

/** Links every page carries: privacy, credits and the Learner's own progress. */
export function SiteFooter() {
  return (
    <footer className="mt-12 border-t border-line pb-24 sm:pb-0">
      <nav aria-label="Site" className="mx-auto flex max-w-5xl flex-wrap gap-x-6 gap-y-2 px-4 py-6 text-sm text-ink-soft sm:px-6">
        <Link href="/privacy" className="hover:text-ink">
          Privacy
        </Link>
        <Link href="/attribution" className="hover:text-ink">
          Credits and licences
        </Link>
        <Link href="/account#progress" className="hover:text-ink">
          Export or import your progress
        </Link>
        <span className="sm:ml-auto">Torii is free. Content is Draft until reviewed.</span>
      </nav>
    </footer>
  );
}
