import type { CSSProperties, ReactNode } from "react";
import { themes, type ThemeId } from "./themes";

/** CSS custom properties that give a subtree a Theme's accent colours. */
export function themeStyle(id: ThemeId): CSSProperties {
  const { colors } = themes[id];
  return {
    "--accent-light": colors.accent,
    "--accent-dark": colors.accentDark,
    "--on-accent-light": colors.onAccent,
  } as CSSProperties;
}

/** Applies a Theme's accent colours to everything inside it. */
export function ThemeScope({
  theme,
  children,
  className,
}: {
  theme: ThemeId;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div data-theme={theme} style={themeStyle(theme)} className={className}>
      {children}
    </div>
  );
}
