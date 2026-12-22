// Readings of numbers with counters. kuromoji reads each part on its own, so 一人 comes out as
// いちにん and 三匹 as さんひき. These rules put the usual reading back.

const digits: Record<string, string> = Object.fromEntries(
  [..."〇一二三四五六七八九"].flatMap((kanji, n) => [
    [String(n), kanji],
    [String.fromCharCode(0xff10 + n), kanji],
  ]),
);

/** "14" and "１４" as 十四, so that one set of rules covers both spellings. Longer numbers keep their last part only. */
export function kanjiNumber(number: string): string {
  if (![...number].every((c) => c in digits)) return number;
  const plain = [...number].map((c) => digits[c]).join("").replace(/^〇+/, "");
  if (plain.length < 2) return plain;
  const [tens, ones] = [...plain].slice(-2);
  if (tens === "〇" && ones === "〇") return plain.length === 3 ? "百" : "千";
  const rest = (tens === "〇" ? "" : tens === "一" ? "十" : tens + "十") + (ones === "〇" ? "" : ones);
  return plain.length > 2 ? "百" + rest : rest;
}

/** 二日 is ふつか: the reading of the number, then か. */
const dayStems: Record<string, string> = {
  二: "ふつ", 三: "みっ", 四: "よっ", 五: "いつ", 六: "むい", 七: "なの", 八: "よう", 九: "ここの", 十: "とお", 十四: "よっ", 二十四: "よっ",
};

/** Counters read with ひと and ふた: 一晩, 二切れ. */
const nativeCounters = new Set(["晩", "切れ", "組", "箱", "袋", "部屋", "粒", "通り", "握り", "皿", "瓶", "口", "月", "言"]);

/** 四 is よ before these (四年, 四時, 四人). */
const yoCounters = /^(人|年|時|円)/;
/** Number endings that shorten before a k sound (一回 いっかい), and before an s or t sound (一歳 いっさい). */
const beforeK: Record<string, string> = { 一: "いっ", 六: "ろっ", 八: "はっ", 十: "じゅっ", 百: "ひゃっ" };
const beforeST: Record<string, string> = { 一: "いっ", 八: "はっ", 十: "じゅっ" };

const kCounters = /^(回|階|個|ヶ月|か月|カ月|ヵ月|ヶ国|か国|カ国|ヵ国|件|軒|脚|機|曲|キロ|ヶ所|か所|カ所|箇所)/;
const stCounters = /^(歳|才|週|冊|足|頭|点|通$|着|隻|章|世紀|センチ|トン|周)/;
/** After 三 and 何: 三匹 さんびき, 何本 なんぼん. */
const voicedH = /^(匹|杯|本|票)/;
/** After 三 and 何: 三分 さんぷん, 三泊 さんぱく. */
const halfVoicedH = /^(分|泊|発|歩)/;

const voice = (kana: string) => kana.replace(/^[はひふへほ]/, (c) => String.fromCharCode(c.charCodeAt(0) + 1));
const halfVoice = (kana: string) => kana.replace(/^[はひふへほ]/, (c) => String.fromCharCode(c.charCodeAt(0) + 2));

export interface CounterReading {
  /** Reading of the last word of the number, or null to keep it. */
  number: string | null;
  /** Reading of the counter, or null to keep it. */
  counter: string | null;
  /** Reading of the word before the last one in the number: only 二十日 (はつか) and 二十歳 (はたち) need it. */
  beforeNumber?: string;
}

const keep: CounterReading = { number: null, counter: null };

/** `number` is the whole number as written (二十四), `reading` is the counter's own reading. */
export function counterReading(number: string, counter: string, reading: string, afterMonth = false): CounterReading {
  const n = kanjiNumber(number);
  const last = [...n].at(-1) ?? "";

  if (counter === "人" && n === "一") return { number: "ひと", counter: "り" };
  if (counter === "人" && n === "二") return { number: "ふた", counter: "り" };

  if (counter === "日" || counter === "日間") {
    const tail = counter === "日間" ? "かん" : "";
    if (n === "一" && afterMonth && !tail) return { number: "つい", counter: "たち" };
    if (n === "二十") return { beforeNumber: "は", number: "つ", counter: "か" + tail };
    if (n in dayStems) return { number: dayStems[n], counter: "か" + tail };
    return keep;
  }

  if ((counter === "歳" || counter === "才") && n === "二十") return { beforeNumber: "は", number: "た", counter: "ち" };

  if (nativeCounters.has(counter)) {
    if (n === "一") return { number: "ひと", counter: null };
    if (n === "二") return { number: "ふた", counter: null };
    return keep;
  }

  if (counter === "百" || counter === "千") {
    const voiced = counter === "百" ? "びゃく" : "ぜん";
    if (last === "三" || last === "何") return { number: null, counter: voiced };
    if (counter === "百" && last === "六") return { number: "ろっ", counter: "ぴゃく" };
    if (last === "八") return { number: "はっ", counter: counter === "百" ? "ぴゃく" : null };
    if (counter === "千" && last === "一") return { number: "いっ", counter: null };
    return keep;
  }

  if (counter.startsWith("時") && !counter.startsWith("時代")) {
    if (last === "七") return { number: "しち", counter: null };
    if (last === "九") return { number: "く", counter: null };
  }
  if (last === "四" && yoCounters.test(counter)) return { number: "よ", counter: null };

  // 三百 is already さんびゃく, so its last part shortens to びゃっ.
  const hundreds = last === "百" ? { 三: "びゃっ", 何: "びゃっ", 六: "ぴゃっ", 八: "ぴゃっ" }[[...n].at(-2) ?? ""] : undefined;
  const shortened = hundreds ?? beforeK[last] ?? null;
  if (kCounters.test(counter)) {
    const voicedFloor = counter.startsWith("階") && (last === "三" || last === "何");
    return { number: shortened, counter: voicedFloor ? "がい" : null };
  }
  if (stCounters.test(counter)) return { number: beforeST[last] ?? null, counter: null };

  if (/^[はひふへほ]/.test(reading) && (voicedH.test(counter) || halfVoicedH.test(counter))) {
    if (shortened) return { number: shortened, counter: halfVoice(reading) };
    if (last === "三" || last === "何") return { number: null, counter: voicedH.test(counter) ? voice(reading) : halfVoice(reading) };
    if (last === "千" && voicedH.test(counter)) return { number: null, counter: voice(reading) };
    if (last === "四" && counter.startsWith("分")) return { number: null, counter: halfVoice(reading) };
  }
  return keep;
}
