/**
 * Torii's app icon: a torii gate in paper colour on the Home accent, drawn
 * from simple shapes so no font is needed. scripts/themes/build-icons.ts
 * turns it into the favicon and the install icons.
 */
import { themes } from "./themes";

const accent = themes.home.colors.accent;
const paper = "#f7f3ec";

/** The gate, on a 512 × 512 canvas, centred on (256, 272). */
const gate = `
  <path d="M64 132 Q256 168 448 132 L440 176 Q256 204 72 176 Z"/>
  <rect x="112" y="184" width="288" height="26" rx="3"/>
  <rect x="104" y="248" width="304" height="28" rx="3"/>
  <rect x="242" y="206" width="28" height="46"/>
  <path d="M158 206 H192 L198 432 H148 Z"/>
  <path d="M320 206 H354 L364 432 H314 Z"/>`;

/**
 * "any": a rounded tile, for favicons and most launchers.
 * "maskable": edge to edge, with the gate inside the safe zone, for launchers that crop to a shape.
 */
export function toriiIconSvg(kind: "any" | "maskable"): string {
  const background =
    kind === "any" ? `<rect width="512" height="512" rx="112" fill="${accent}"/>` : `<rect width="512" height="512" fill="${accent}"/>`;
  const scale = kind === "any" ? 0.86 : 0.66;
  const shift = 256 - 272 * scale;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">${background}<g fill="${paper}" transform="translate(${(256 - 256 * scale).toFixed(1)} ${shift.toFixed(1)}) scale(${scale})">${gate}</g></svg>`;
}

export const iconColors = { accent, paper };
