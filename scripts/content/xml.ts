/**
 * Minimal readers for the EDRDG XML files, whose layout is simple and stable.
 * JMdict marks codes as DTD entities (&v5u;); we keep the entity name as the code.
 */
const standard: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };

export function decode(text: string): string {
  return text.replace(/&([\w-]+);/g, (_, name: string) => standard[name] ?? name);
}

/** Text content of every <tag ...>…</tag> directly inside `xml`, in order. */
export function all(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "g");
  return [...xml.matchAll(re)].map((m) => decode(m[1]));
}

/** Like `all`, but also returns each element's attributes. */
export function allWithAttrs(xml: string, tag: string): { text: string; attrs: Record<string, string> }[] {
  const re = new RegExp(`<${tag}((?:\\s[^>]*)?)>([\\s\\S]*?)</${tag}>`, "g");
  return [...xml.matchAll(re)].map((m) => ({
    text: decode(m[2]),
    attrs: Object.fromEntries([...m[1].matchAll(/([\w:]+)="([^"]*)"/g)].map((a) => [a[1], a[2]])),
  }));
}

export function first(xml: string, tag: string): string | undefined {
  return all(xml, tag)[0];
}

/** Raw (undecoded) blocks of <tag>…</tag>, for nested structures. */
export function blocks(xml: string, tag: string): string[] {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>[\\s\\S]*?</${tag}>`, "g");
  return [...xml.matchAll(re)].map((m) => m[0]);
}
