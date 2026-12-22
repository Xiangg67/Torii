/** What a Grammar Point's author writes, and patterns that several points share. */
import type { PointSource, Pred, Tok } from "../../scripts/content/grammarEngine";

export interface GrammarSource extends PointSource {
  /** Becomes the Card ID grammar:<slug> (ADR 0007): never rename one. */
  slug: string;
  title: string;
  meaning: string;
  formation: string[];
  explanation: string[];
  notes?: string[];
}

/** The て or で of a verb's て-form. */
export const te: Pred = (t) => t.pos === "助詞" && t.d1 === "接続助詞" && (t.s === "て" || t.s === "で");

/** The た or だ of a verb's た-form. */
export const ta: Pred = (t) => t.pos === "助動詞" && t.base === "た" && (t.s === "た" || t.s === "だ");

/** A verb or auxiliary in its dictionary form (行く, 食べられる). */
export const dictionaryForm: Pred = (t) => (t.pos === "動詞" || t.pos === "助動詞") && t.form === "基本形";

/** A verb's stem, as before ます (行き, 食べ). */
export const stem: Pred = (t) => t.pos === "動詞" && t.form === "連用形";

export const textOf = (toks: Tok[]) => toks.map((t) => t.s).join("");
