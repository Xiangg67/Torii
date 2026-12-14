/**
 * The four kana Decks, written by hand (no external source).
 * Romaji: the first spelling is Hepburn and is the one shown; the rest
 * (Nihon-shiki/Kunrei and common typing spellings) are also accepted.
 */
import { kanaCardId } from "../../src/content/cardIds";
import type { KanaCard, KanaDeck } from "../../src/content/types";

type Row = [kana: string, ...romaji: string[]][];

const base: Row = [
  ["あ", "a"], ["い", "i"], ["う", "u"], ["え", "e"], ["お", "o"],
  ["か", "ka"], ["き", "ki"], ["く", "ku"], ["け", "ke"], ["こ", "ko"],
  ["さ", "sa"], ["し", "shi", "si"], ["す", "su"], ["せ", "se"], ["そ", "so"],
  ["た", "ta"], ["ち", "chi", "ti"], ["つ", "tsu", "tu"], ["て", "te"], ["と", "to"],
  ["な", "na"], ["に", "ni"], ["ぬ", "nu"], ["ね", "ne"], ["の", "no"],
  ["は", "ha"], ["ひ", "hi"], ["ふ", "fu", "hu"], ["へ", "he"], ["ほ", "ho"],
  ["ま", "ma"], ["み", "mi"], ["む", "mu"], ["め", "me"], ["も", "mo"],
  ["や", "ya"], ["ゆ", "yu"], ["よ", "yo"],
  ["ら", "ra"], ["り", "ri"], ["る", "ru"], ["れ", "re"], ["ろ", "ro"],
  ["わ", "wa"], ["を", "wo", "o"],
  ["ん", "n", "nn"],
];

const voiced: Row = [
  ["が", "ga"], ["ぎ", "gi"], ["ぐ", "gu"], ["げ", "ge"], ["ご", "go"],
  ["ざ", "za"], ["じ", "ji", "zi"], ["ず", "zu"], ["ぜ", "ze"], ["ぞ", "zo"],
  ["だ", "da"], ["ぢ", "ji", "di", "zi"], ["づ", "zu", "du"], ["で", "de"], ["ど", "do"],
  ["ば", "ba"], ["び", "bi"], ["ぶ", "bu"], ["べ", "be"], ["ぼ", "bo"],
  ["ぱ", "pa"], ["ぴ", "pi"], ["ぷ", "pu"], ["ぺ", "pe"], ["ぽ", "po"],
];

const combos: Row = [
  ["きゃ", "kya"], ["きゅ", "kyu"], ["きょ", "kyo"],
  ["しゃ", "sha", "sya"], ["しゅ", "shu", "syu"], ["しょ", "sho", "syo"],
  ["ちゃ", "cha", "tya", "cya"], ["ちゅ", "chu", "tyu", "cyu"], ["ちょ", "cho", "tyo", "cyo"],
  ["にゃ", "nya"], ["にゅ", "nyu"], ["にょ", "nyo"],
  ["ひゃ", "hya"], ["ひゅ", "hyu"], ["ひょ", "hyo"],
  ["みゃ", "mya"], ["みゅ", "myu"], ["みょ", "myo"],
  ["りゃ", "rya"], ["りゅ", "ryu"], ["りょ", "ryo"],
  ["ぎゃ", "gya"], ["ぎゅ", "gyu"], ["ぎょ", "gyo"],
  ["じゃ", "ja", "zya", "jya"], ["じゅ", "ju", "zyu", "jyu"], ["じょ", "jo", "zyo", "jyo"],
  ["びゃ", "bya"], ["びゅ", "byu"], ["びょ", "byo"],
  ["ぴゃ", "pya"], ["ぴゅ", "pyu"], ["ぴょ", "pyo"],
];

/** Hiragana → katakana: the blocks are 0x60 code points apart. */
export function toKatakana(hira: string): string {
  return [...hira].map((c) => String.fromCodePoint(c.codePointAt(0)! + 0x60)).join("");
}

const hiragana = (rows: Row): KanaCard[] =>
  rows.map(([kana, ...romaji]) => ({ id: kanaCardId(kana), kana, script: "hiragana", romaji }));

const katakana = (rows: Row): KanaCard[] =>
  rows.map(([kana, ...romaji]) => {
    const k = toKatakana(kana);
    return { id: kanaCardId(k), kana: k, script: "katakana", romaji };
  });

export function buildKanaDecks(): KanaDeck[] {
  return [
    {
      id: "hiragana",
      name: "Hiragana",
      nameJa: "ひらがな",
      description: "The 46 basic hiragana, the first script to learn.",
      cards: hiragana(base),
    },
    {
      id: "katakana",
      name: "Katakana",
      nameJa: "カタカナ",
      description: "The 46 basic katakana, used for loanwords and emphasis.",
      cards: katakana(base),
    },
    {
      id: "dakuten",
      name: "Dakuten",
      nameJa: "濁音・半濁音",
      description: "Kana with ゛ and ゜ marks, which change their sound: が, ぱ, ガ, パ and the rest.",
      cards: [
        ...hiragana(voiced),
        ...katakana(voiced),
        { id: kanaCardId("ヴ"), kana: "ヴ", script: "katakana", romaji: ["vu"] },
      ],
    },
    {
      id: "combinations",
      name: "Combinations",
      nameJa: "拗音",
      description: "Kana joined with a small ゃ, ゅ or ょ: きゃ, しゅ, チョ and the rest.",
      cards: [...hiragana(combos), ...katakana(combos)],
    },
  ];
}
