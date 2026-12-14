"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AccountLink } from "@/components/account/AccountLink";
import { themes, themeIds, type ThemeId } from "@/themes/themes";
import { themeStyle } from "@/themes/ThemeScope";

const hrefFor = (id: ThemeId) => (id === "home" ? "/" : `/${id}`);

/** The tab to mark as current: Home on "/", a Section on its pages, none elsewhere (Account, Privacy…). */
function activeTheme(pathname: string): ThemeId | null {
  if (pathname === "/") return "home";
  const first = pathname.split("/")[1];
  return (themeIds as string[]).includes(first) ? (first as ThemeId) : null;
}

/**
 * Top bar on wide screens, bottom tab bar on phones.
 * Each tab carries its own Theme's accent, so the active tab shows where you are.
 */
export function SiteNav() {
  const pathname = usePathname();
  const current = activeTheme(pathname);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur supports-[backdrop-filter]:bg-paper/75">
        <div className="mx-auto flex h-14 max-w-5xl items-center gap-6 px-4 sm:px-6">
          <Link href="/" className="flex items-baseline gap-2 font-semibold tracking-tight" aria-label="Torii, go to Home">
            <span lang="ja" aria-hidden className="font-jp text-xl text-[#b3301e] dark:text-[#f08a6c]">
              鳥居
            </span>
            <span className="text-lg">Torii</span>
          </Link>
          <nav aria-label="Sections" className="ml-auto hidden sm:block">
            <ul className="flex gap-1">
              {themeIds.map((id) => (
                <li key={id} style={themeStyle(id)} data-theme={id}>
                  <Link
                    href={hrefFor(id)}
                    aria-current={id === current ? "page" : undefined}
                    className="flex items-baseline gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-soft transition-colors hover:bg-accent/10 hover:text-ink aria-[current=page]:bg-accent aria-[current=page]:text-on-accent"
                  >
                    {themes[id].title}
                    <span lang="ja" aria-hidden className="font-jp text-xs opacity-80">
                      {themes[id].titleJa}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="ml-auto sm:ml-0">
            <AccountLink />
          </div>
        </div>
      </header>

      <nav
        aria-label="Sections"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur sm:hidden"
      >
        <ul className="grid grid-cols-5">
          {themeIds.map((id) => (
            <li key={id} style={themeStyle(id)} data-theme={id}>
              <Link
                href={hrefFor(id)}
                aria-current={id === current ? "page" : undefined}
                className="group flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-ink-soft aria-[current=page]:text-accent"
              >
                <span
                  lang="ja"
                  aria-hidden
                  className="font-jp flex h-7 min-w-11 items-center justify-center rounded-full px-2 text-sm group-aria-[current=page]:bg-accent group-aria-[current=page]:text-on-accent"
                >
                  {themes[id].titleJa}
                </span>
                {themes[id].title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
