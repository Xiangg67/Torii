import { all, any, aux, base, END, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, te, type GrammarSource } from "../source";

// ---------- Wrong options for compound verbs ----------

/** The endings of a verb that joins another verb's stem. */
interface Endings {
  mizen: string;
  renyou: string;
  /** Before て and た. */
  onbin: string;
  dict: string;
  katei: string;
  volitional: string;
  command: string;
}

interface Ending extends Endings {
  /** The unchanging part, in kanji and in kana. */
  root: [string, string];
}

const ichidan = (kanji: string, kana: string): Ending => ({
  root: [kanji, kana],
  mizen: "",
  renyou: "",
  onbin: "",
  dict: "る",
  katei: "れ",
  volitional: "よ",
  command: "ろ",
});

/** `row` is the verb's five endings, e.g. らりるれろ. */
const godan = (kanji: string, kana: string, row: string, onbin: string): Ending => ({
  root: [kanji, kana],
  mizen: row[0],
  renyou: row[1],
  onbin,
  dict: row[2],
  katei: row[3],
  volitional: row[4],
  command: row[3],
});

const hajimeru = ichidan("始め", "はじめ");
const hajimerareru = ichidan("始められ", "はじめられ");
const tsuzukeru = ichidan("続け", "つづけ");
const sugiru = ichidan("すぎ", "すぎ");
const kakeru = ichidan("かけ", "かけ");
const naoseru = ichidan("直せ", "なおせ");
const aeru = ichidan("合え", "あえ");
const owaru = godan("終わ", "おわ", "らりるれろ", "っ");
const kiru = godan("切", "き", "らりるれろ", "っ");
const naosu = godan("直", "なお", "さしすせそ", "し");
const dasu = godan("出", "だ", "さしすせそ", "し");
/** 〜たがる, "show signs of wanting to". */
const tagaru = godan("たが", "たが", "らりるれろ", "っ");

/** What follows て-form and た-form sounds: た, て, たら, てる, ちゃう, とく … */
const takesTeForm = (t?: Tok) => !!t && /^(た|て|だ|で|ちゃ|じゃ|とい|とく|とか)/.test(t.s) && t.base !== "たい" && t.base !== "たがる" && t.base !== "です";

/** The word after the answer. */
const nextTo = (answer: Tok[], sentence: Tok[]) => sentence[sentence.indexOf(answer[answer.length - 1]) + 1];

/** Which ending the last word of the answer has. */
function endingOf(answer: Tok[], sentence: Tok[]): keyof Endings {
  if (takesTeForm(nextTo(answer, sentence))) return "onbin";
  const form = answer[answer.length - 1].form;
  if (form === "基本形") return "dict";
  if (form === "未然ウ接続") return "volitional";
  if (form === "未然形") return "mizen";
  if (form === "仮定形") return "katei";
  if (form.startsWith("命令")) return "command";
  return "renyou";
}

const inflect = (v: Ending, ending: keyof Endings, kana = false) => v.root[kana ? 1 : 0] + v[ending];

/** Swaps the second verb (`second` matches how it starts) for others in the same form: 降り出し → 降り終わり. */
const swapSecondVerb =
  (second: string, others: (answer: Tok[], ending: keyof Endings) => Ending[]) =>
  (answer: Tok[], sentence: Tok[]): string[] => {
    const [, first, start] = new RegExp(`^(.*)(${second})[^${second}]*$`).exec(answer[0].s) ?? ["", "", ""];
    const kana = /^[ぁ-ん]+$/.test(start);
    const ending = endingOf(answer, sentence);
    return others(answer, ending).map((v) => first + inflect(v, ending, kana));
  };

/** A second verb that kuromoji splits off (食べ|きれ), after a verb's stem. */
const second = (...forms: string[]): Pred => (t) => t.pos === "動詞" && t.d1 === "非自立" && forms.includes(t.base);
/** A compound that kuromoji keeps as one word (降り出す). */
const compound = (...forms: string[]): Pred => (t) => t.pos === "動詞" && forms.includes(t.base);

const thoroughly = /^(眠り|寝|考え|思い|書き|打ち)/;

export const points: GrammarSource[] = [
  {
    slug: "darake",
    title: "〜だらけ",
    meaning: "full of, covered in (something unwelcome)",
    formation: ["Noun + だらけ (+ だ / の + Noun / になる)"],
    explanation: [
      "Noun + だらけ says that something is covered with or full of that noun, and that there is far too much of it. 靴が泥だらけだ means \"The shoes are covered in mud\".",
      "It is mostly used for things you'd rather not have: mud, dust, mistakes, rubbish, debts. The result behaves like a noun, so it takes だ at the end of a sentence and の before another noun: 間違いだらけの作文, an essay full of mistakes.",
    ],
    notes: ["For something pleasant, or simply a large quantity, use いっぱい: 花でいっぱいの庭, a garden full of flowers."],
    match: { before: [any(noun, pos("名詞", "接尾"))], blank: [(t) => t.s === "だらけ" && t.pos === "名詞"] },
    choices: ["なし", "ごと", "向け"],
    prefer: [8635736, 2706843, 228168, 219654, 12003657, 228083, 11394599, 10498635],
    skip: [8901604, 200129, 2432334, 5288],
  },
  {
    slug: "kireru",
    title: "〜きる / 〜きれない",
    meaning: "do completely; can't do all of",
    formation: ["Verb stem (ます-form without ます) + きる", "Verb stem + きれない (can't finish, too much to)"],
    explanation: [
      "きる (also written 切る) after a verb stem means doing something right to the end, with nothing left: 本を読みきる, to read a book to the last page. With verbs for a state, it means the state is total: 疲れきっている, to be utterly exhausted.",
      "The potential form きれる is very common in the negative. 食べきれない means there is so much that you can't eat it all. It often comes before ほど: 食べきれないほどの料理, more food than anyone could eat.",
    ],
    notes: [
      "〜終わる only says that an action comes to an end. 〜きる stresses that all of it gets done, often with effort.",
      "待ちきれない is a set use: \"can't wait\", because you're so excited.",
    ],
    match: [
      { before: [stem], blank: [second("切る", "きる", "切れる", "きれる")] },
      { blank: [compound("使い切る", "読み切る", "読み切れる", "数え切れる", "出し切る", "言い切る")] },
    ],
    choices: swapSecondVerb("切|き", (answer) => (/れる$/.test(answer[0].base) ? [hajimerareru, naoseru, aeru] : [hajimeru, tsuzukeru, kakeru])),
    prefer: [11344083, 8608682, 11561292, 200072, 179461, 9142076, 8582308, 10253173],
    skip: [891764, 8002418],
  },
  {
    slug: "kakeru",
    title: "〜かける",
    meaning: "be partway through; be on the point of",
    formation: ["Verb stem + かける", "Verb stem + かけの + Noun", "Verb stem + かけだ / かけにする"],
    explanation: [
      "かける after a verb stem says that something has started, or is just about to happen, but is not complete. 花が枯れかけている: the flowers are starting to die, but aren't dead yet.",
      "The stem + かけ also works as a noun. 飲みかけのお茶 is tea that someone has started drinking and left, and 仕事をやりかけにする means to leave work half-done.",
    ],
    notes: [
      "With verbs for sudden events, かけた means it nearly happened: 転びかけた, I almost fell over.",
      "話しかける (speak to someone) and 笑いかける (smile at someone) are a different かける: they mean directing an action at a person, not leaving it unfinished.",
    ],
    match: [
      {
        before: [(t) => stem(t) && !/^(話し|語り|笑い|微笑み|ほほえみ|呼び|押し|押|働き|振り|吹き|し|もたれ|もたせ|立て|投げ|問い|引き|さし|み)$/.test(t.s)],
        blank: [(t) => t.pos === "動詞" && (t.base === "かける" || t.base === "掛ける")],
      },
    ],
    // やりかけの works like a noun, where 〜たがり would be odd.
    choices: swapSecondVerb("掛|か", (_, ending) => [kiru, sugiru, ending === "renyou" ? naosu : tagaru]),
    prefer: [222727, 9336232, 188770, 8822080, 184870, 147864, 11637399, 126841],
  },
  {
    slug: "naosu",
    title: "〜直す",
    meaning: "do again, redo (to get it right)",
    formation: ["Verb stem + 直す"],
    explanation: [
      "直す on its own means to fix or correct. After a verb stem it means doing the action over again, usually because the first attempt wasn't good enough: 作文を書き直す, to rewrite an essay.",
      "It conjugates like any 〜す verb: 書き直します, 書き直して, 書き直した. A few combinations are everyday words in their own right, such as やり直す (start over), 考え直す (think again) and かけ直す (call back).",
    ],
    notes: ["もう一度 only says \"one more time\". 〜直す adds that the new attempt replaces or improves on the old one, and the two are often used together."],
    match: [
      { before: [stem], blank: [second("直す", "なおす")] },
      { blank: [compound("書き直す", "やり直す", "考え直す", "読み直す", "作り直す", "塗り直す", "言い直す")] },
    ],
    choices: swapSecondVerb("直|な", () => [owaru, sugiru, hajimeru]),
    prefer: [1129887, 3416699, 123925, 8445945, 2309207, 9641004, 888508, 222074],
    skip: [10301661, 194501],
  },
  {
    slug: "au-mutual",
    title: "〜合う",
    meaning: "do to or with each other",
    formation: ["Verb stem + 合う"],
    explanation: [
      "合う after a verb stem makes the action mutual: two or more people do it to, or with, each other. 助ける is to help; 助け合う is to help one another.",
      "The people involved are the subject together (二人は愛し合っている, the two love each other), or one is the subject and the other takes と: 友達と話し合う, to talk something over with a friend.",
    ],
    notes: ["お互いに or 互いに (mutually) is often added. It strengthens the meaning, but 合う already says \"each other\" by itself."],
    match: [
      { before: [any(stem, (t) => t.s === "し" && t.pos === "動詞")], blank: [second("合う", "あう")] },
      { blank: [compound("助け合う", "愛し合う", "話し合う", "分け合う", "言い合う", "語り合う", "競い合う", "憎み合う", "譲り合う", "教え合う", "見つめ合う")] },
    ],
    choices: swapSecondVerb("合|あ", () => [naosu, kakeru, sugiru]),
    prefer: [165844, 11933089, 95984, 11584638, 97211, 4884, 2255831, 165786],
    skip: [2686559, 2414126, 123069],
  },
  {
    slug: "dasu",
    title: "〜出す",
    meaning: "suddenly begin to",
    formation: ["Verb stem + 出す"],
    explanation: [
      "出す after a verb stem means that an action or event starts, typically all at once and without warning. 子供が泣き出した: the child burst into tears.",
      "Because the start is sudden, it suits things nobody planned: rain, laughter, tears, a noise. For the same reason, don't use it for your own intentions or for requests. \"Let's start eating\" is 食べ始めましょう, not 食べ出しましょう.",
    ],
    notes: [
      "〜始める is the neutral \"begin to\", and works for planned actions as well as natural ones.",
      "With other verbs, 出す keeps its basic meaning \"out\": 取り出す (take out), 飛び出す (rush out). 思い出す is simply the verb \"to remember\".",
    ],
    match: [
      {
        before: [(t) => stem(t) && /^(泣き|笑い|歩き|走り|鳴り|降り|しゃべり|食べ|動き|怒り|吠え|話し|踊り|歌い)$/.test(t.s)],
        blank: [second("出す", "だす")],
      },
      { blank: [compound("降り出す", "降りだす", "泣き出す", "泣きだす", "笑い出す", "笑いだす", "歩き出す", "走り出す", "動き出す", "鳴り出す")] },
    ],
    choices: swapSecondVerb("出|だ", () => [owaru, tsuzukeru, sugiru]),
    prefer: [10187808, 150310, 206013, 1181300, 11991866, 2446699, 216115, 167273, 11839795],
    skip: [2495348],
  },
  {
    slug: "komu",
    title: "〜込む",
    meaning: "into; deeply, thoroughly",
    formation: ["Verb stem + 込む"],
    explanation: [
      "込む adds one of two ideas to a verb stem. The first is movement into something: 飛び込む (jump into), 書き込む (write in), 押し込む (push in). The place takes に: 川に飛び込む, to jump into a river.",
      "The second is doing something deeply or for a long time, so that you're absorbed in it: 考え込む (be lost in thought), 眠り込む (fall fast asleep), 話し込む (get deep into conversation).",
    ],
    notes: ["You can't attach 込む to just any verb. Learn each combination as a word, using these two ideas to work out what it means. Some have drifted further: 申し込む is \"to apply\"."],
    match: [
      {
        blank: [
          compound("飛び込む", "押し込む", "乗り込む", "眠り込む", "書き込む", "積み込む", "取り込む", "吸い込む", "考え込む", "詰め込む", "駆け込む", "倒れ込む", "潜り込む", "差し込む", "打ち込む"),
          any(te, ta, (t) => t.s === "だ" && t.pos === "助動詞", (t) => t.s === "で" && t.pos === "助詞"),
        ],
      },
    ],
    choices: (answer) => {
      const first = answer[0].s.replace(/込.*$/, "");
      const past = answer[1].s === "だ";
      return (thoroughly.test(first) ? [naosu, owaru, sugiru] : [dasu, kakeru, sugiru]).map((v) => first + inflect(v, "onbin") + (past ? "た" : "て"));
    },
    prefer: [2700150, 108475, 155992, 113143, 166015, 84341, 1245258, 8679300],
    skip: [149822, 10166977],
  },
  {
    slug: "te-bakari-iru",
    title: "〜てばかりいる",
    meaning: "do nothing but, be always doing",
    formation: ["Verb て-form + ばかりいる"],
    explanation: [
      "Putting ばかり between the て and いる of 〜ている says that someone does that one thing all the time, or far too much. 弟はゲームをしてばかりいる means \"My little brother does nothing but play games\".",
      "It usually carries criticism. To tell someone to stop and do something else, use 〜てばかりいないで: 寝てばかりいないで、手伝って, don't just lie there, help me.",
    ],
    notes: [
      "Don't mix it up with 〜たばかり, which means \"have just done\": 食べたばかり is \"just ate\", 食べてばかり is \"always eating\".",
      "When the complaint is about the object, ばかり can follow the noun instead: 肉ばかり食べている, eats nothing but meat.",
    ],
    accept: { ばかり: ["ばっかり"] },
    match: { before: [verb, te], blank: [particle("ばかり")], after: [base("いる")] },
    choices: ["から", "さえ", "ほど"],
    prefer: [210227, 200113, 10085611, 93256, 114481, 101650, 84723, 161373],
    skip: [147362, 2734229, 109884],
  },
  {
    slug: "te-tamaranai",
    title: "〜てたまらない / 〜てしかたがない",
    meaning: "unbearably, so … I can't stand it",
    formation: [
      "い-adjective: 〜くて + たまらない / しかたがない",
      "な-adjective + で + たまらない / しかたがない",
      "Verb stem + たくて + たまらない / しかたがない (dying to)",
    ],
    explanation: [
      "たまらない means \"can't be endured\". After a て-form it says that a feeling or physical sensation is so strong you can hardly bear it: 頭が痛くてたまらない, my head is killing me. With 〜たい it means \"dying to\": 日本へ行きたくてたまらない.",
      "〜てしかたがない is used in much the same way; literally, \"there's nothing to be done about it\". In conversation it is often 〜てしかたない or 〜てしょうがない.",
      "The sentence describes the speaker's own feeling. For someone else, add something like らしい or ようだ, or put it in a narrative past.",
    ],
    notes: [
      "〜てしかたがない also goes with things that happen to you against your will, such as 気になる or 涙が出る. たまらない prefers feelings, sensations and wishes.",
      "The Cards for this point practise たまらない.",
    ],
    accept: { たまらない: ["仕方[しかた]がない", "仕方[しかた]ない", "しょうがない"], たまらなかった: ["仕方[しかた]がなかった", "仕方[しかた]なかった", "しょうがなかった"] },
    match: [
      { before: [any(te, word("で"))], blank: [word("たまらない")] },
      { before: [any(te, word("で"))], blank: [word("たまらなかっ"), ta] },
      { before: [any(te, word("で"))], blank: [word("たまら"), aux("ない", "ない")] },
    ],
    choices: (answer) => ["つまらな", "かまわな", "足りな"].map((s) => s + (answer[answer.length - 1].s === "た" ? "かった" : "い")),
    prefer: [91786, 1127559, 140358, 101016, 157909, 11510671, 10942473, 10492374],
  },
  {
    slug: "furi-wo-suru",
    title: "〜ふりをする",
    meaning: "pretend to",
    formation: ["Verb plain form (or 〜ている / 〜ない) + ふりをする", "い-adjective + ふりをする", "な-adjective + な + ふりをする", "Noun + の + ふりをする"],
    explanation: [
      "ふり means outward behaviour or an act. X ふりをする is to act as if X were true when it isn't: 知っているふりをする, to pretend to know; 病気のふりをする, to pretend to be ill.",
      "ふり is a noun, so the words before it are in the form that goes before a noun. The tense there shows what is being faked. 寝たふりをする is pretending to have fallen asleep, that is, to be asleep.",
    ],
    notes: ["It is also written 振り or フリ. 見て見ぬふりをする is a set phrase: to turn a blind eye."],
    match: { before: [(t) => t.pos === "動詞" || t.pos === "助動詞" || t.pos === "形容詞" || t.s === "の"], blank: [word("ふり", "振り", "フリ")], after: [particle("を"), base("する")] },
    en: /pretend|as if|act/i,
    choices: ["まま", "つもり", "ばかり"],
    prefer: [8594444, 90917, 8870908, 7798744, 8967773, 2097886, 8612222, 11286414],
  },
  {
    slug: "you-to-suru",
    title: "〜ようとする",
    meaning: "try to; be about to",
    formation: ["Verb volitional form (〜よう / 〜おう) + とする", "Verb volitional form + としない (won't, refuses to)"],
    explanation: [
      "The volitional form + とする means making an attempt: ドアを開けようとした, I tried to open the door. It often implies that the attempt failed or was interrupted.",
      "It can also mean being on the very point of something, especially with ところ or とき: 寝ようとしたとき、電話が鳴った, the phone rang just as I was about to go to sleep. Things without a will can be the subject here: 日が沈もうとしている, the sun is about to set.",
      "The negative 〜ようとしない says that someone shows no willingness at all: 子供は薬を飲もうとしない, the child won't take the medicine.",
    ],
    notes: ["Compare 〜てみる: 食べてみる means you do eat it, to see what it's like. 食べようとする means you make an effort to eat it, and may not manage."],
    match: { before: [aux("う")], blank: [particle("と"), (t) => t.pos === "動詞" && t.base === "する"] },
    en: /\b(try|tries|tried|trying|about to|going to|attempt\w*|won't|wouldn't)\b/i,
    choices: (answer, sentence) =>
      [godan("と言", "といい", "わいうえお", "っ"), godan("にな", "にな", "らりるれろ", "っ"), ichidan("と見", "とみ")].map((v) => inflect(v, endingOf(answer, sentence))),
    prefer: [11027323, 167680, 207265, 147819, 3597435, 183134, 12462047, 210176],
    skip: [105225, 11027324, 160757],
  },
  {
    slug: "you-ni-iu",
    title: "〜ように言う",
    meaning: "tell someone to, ask someone to",
    formation: ["Verb dictionary form + ように + 言う / 頼む / 伝える", "Verb ない-form + ように + 言う / 頼む / 伝える"],
    explanation: [
      "This reports a command or request without quoting it. The person told takes に, and what they should do goes before ように: 弟に部屋を掃除するように言った, I told my little brother to clean his room.",
      "For \"not to\", use the ない-form: 触らないように言われた, I was told not to touch it. The verb at the end can be any verb of asking, ordering or advising, such as 頼む (ask), 注意する (warn) or 命じる (order).",
    ],
    notes: [
      "Compare 〜と言う, which reports what was said: 行くと言った is \"(she) said she would go\", while 行くように言った is \"(she) told (him) to go\".",
      "In writing, the に is often dropped: 行くよう頼んだ.",
    ],
    match: {
      before: [any(dictionaryForm, aux("ない"))],
      blank: [word("よう"), particle("に")],
      after: [base("言う", "いう", "頼む", "伝える", "命じる", "勧める")],
    },
    en: /\b(tell|told|ask|asked|order\w*|advise\w*|said)\b/i,
    choices: ["ために", "ことに", "ままに"],
    prefer: [6850163, 154271, 12629536, 82795, 84512, 1139096, 119089, 11199148],
    skip: [99927, 106445],
  },
  {
    slug: "you-ni-wish",
    title: "〜ますように",
    meaning: "may …, I hope that … (a wish or prayer)",
    formation: ["Verb ます-form + ように", "Verb 〜ません + ように (may … not)", "Noun / な-adjective + でありますように"],
    explanation: [
      "Ending a sentence with 〜ますように makes it a wish or a prayer. 明日晴れますように means \"I hope it's sunny tomorrow\" or \"May it be sunny tomorrow\". You'll see it on New Year cards, on wish strips at the star festival and at shrines.",
      "Something like 祈ります (I pray) or 願っています (I wish) is understood after it, and can be added. For a wish that something won't happen, use ませんように: 雨が降りませんように, please don't let it rain.",
    ],
    notes: ["Use it for things you can't control. For a hope mentioned in ordinary conversation, 〜といいですね is more usual."],
    match: [
      { blank: [aux("ます", "ます"), word("よう"), particle("に")], after: [END] },
      { blank: [aux("ます", "ませ"), aux("ん"), word("よう"), particle("に")], after: [END] },
    ],
    choices: (answer) => ["から", "のに", "まで"].map((end) => (answer[0].s === "ませ" ? "ません" : "ます") + end),
    prefer: [10682593, 10013076, 83950, 80969, 95196, 171289, 230801, 144044],
  },
  {
    slug: "ni-mieru",
    title: "〜に見える",
    meaning: "look, appear (to the eye)",
    formation: ["Noun + に見える", "な-adjective + に見える", "い-adjective: 〜く + 見える", "〜そうに / 〜ように + 見える"],
    explanation: [
      "見える means \"be visible\". With に in front of it, it says how someone or something looks to the person watching: 学生に見える, (he) looks like a student. い-adjectives use their く-form instead: 若く見える, to look young.",
      "It reports an impression and leaves open whether the impression is right. That makes it handy for a contrast: 元気に見えるが、本当は疲れている, (she) looks fine but is actually tired.",
    ],
    notes: [
      "In 遠くに見える or 窓から海が見える, 見える has its basic meaning: something is in sight.",
    ],
    match: { before: [all(any(noun, pos("名詞", "接尾")), not(word("向こう", "むこう", "遠く", "目", "すぐ", "先", "ここ", "空", "中")))], blank: [particle("に"), base("見える")] },
    en: /\blook(s|ed|ing)?\b/i,
    choices: (answer, sentence) =>
      [ichidan("に聞こえ", "にきこえ"), godan("にな", "にな", "らりるれろ", "っ"), godan("に行", "にい", "かきくけこ", "っ")].map((v) => inflect(v, endingOf(answer, sentence))),
    prefer: [7577240, 10007479, 8534190, 10623180, 10367846, 223434, 8555402, 1149201],
    skip: [103267],
  },
  {
    slug: "sasete-morau",
    title: "〜させてもらう",
    meaning: "be allowed to; take the liberty of",
    formation: ["Verb causative て-form (〜させて / 〜せて) + もらう", "Humble: 〜させて + いただく"],
    explanation: [
      "Literally \"receive the favour of being let do something\". The speaker is the one who acts, with someone's permission: 早く帰らせてもらった, I was allowed to go home early.",
      "As a question with もらえる or いただける it is a polite way to ask permission: 写真を撮らせてもらえますか, could I take a photo? As a statement, 〜させていただきます announces politely what you're going to do: 説明させていただきます, allow me to explain.",
    ],
    notes: [
      "Watch who acts. 書いてもらう means someone else writes for you; 書かせてもらう means you write, because someone lets you.",
      "〜させていただく is everywhere in business Japanese. It fits best when you really do need the other person's permission or goodwill.",
    ],
    match: [
      { blank: [any(base("せる", "させる")), te, base("もらう", "もらえる", "いただく", "いただける", "頂く", "頂ける")] },
      { blank: [any(base("せる", "させる")), te, word("い"), word("た"), word("だけ")] },
    ],
    choices: (answer, sentence) =>
      [ichidan("てあげ", "てあげ"), godan("てお", "てお", "かきくけこ", "い"), godan("てしま", "てしま", "わいうえお", "っ")].map(
        (v) => answer[0].s + inflect(v, endingOf(answer, sentence)),
      ),
    prefer: [233394, 3447236, 233226, 235206, 9732707, 1838392, 11883597, 10201252],
  },
  {
    slug: "te-goran",
    title: "〜てごらん",
    meaning: "try doing, go on and do",
    formation: ["Verb て-form + ごらん", "Slightly politer: Verb て-form + ごらんなさい"],
    explanation: [
      "〜てごらん encourages someone to try something: 食べてごらん, go on, try it. It is the kind of thing a parent says to a child, a teacher to a pupil, or an older person to a younger one.",
      "It does the job of 〜てみて (try doing), but sounds like gentle guidance from someone who already knows how it will turn out. 見てごらん is very common for \"look!\"",
    ],
    notes: [
      "Don't use it to your boss or a customer. Although ごらん comes from the honorific ご覧, 〜てごらん talks down slightly. 〜てみてください is safer.",
    ],
    match: { before: [verb], blank: [te, word("ごらん", "ご覧")], after: [not(word("なさい", "に", "ください", "下さい"))] },
    choices: ["{te}しまった", "{te}いない", "{te}ある"],
    prefer: [10555415, 196852, 187881, 208200, 194370, 202837, 189230, 175625],
  },
  {
    slug: "to-shitara",
    title: "〜としたら / 〜とすれば",
    meaning: "supposing that, if it were the case that",
    formation: ["Verb / い-adjective plain form + としたら / とすれば", "Noun / な-adjective + だ + としたら / とすれば"],
    explanation: [
      "This sets up an assumption and then asks or says what follows from it. 一日だけ若くなれるとしたら、何をしますか: supposing you could be young for one day, what would you do?",
      "A plain 〜たら can simply mean \"when\" or \"once\". 〜としたら makes it clear that you're only imagining the situation, or taking it as true for the sake of argument. もし or 仮に (supposing) often comes at the start.",
    ],
    notes: [
      "〜とすれば means nearly the same, but sounds a little more logical and written: \"if we take that as true, then …\". The Cards for this point practise としたら.",
      "ひょっとしたら is a separate expression meaning \"possibly\".",
    ],
    accept: { としたら: ["とすれば", "とすると"] },
    match: { before: [any(dictionaryForm, ta, aux("ない"))], blank: [particle("と"), (t) => t.pos === "動詞" && t.base === "する" && t.s === "し", (t) => t.s === "たら"] },
    en: /\b(if|suppos\w*|assum\w*|were)\b/i,
    choices: ["としては", "といっても", "とともに"],
    prefer: [9926891, 11991839, 236104, 11199142, 224586, 188194, 3579351, 188182],
    skip: [531277],
  },
  {
    slug: "to-iu-no-wa",
    title: "〜というのは",
    meaning: "what is meant by; the fact that, the idea that",
    formation: ["Noun + というのは", "Plain-form sentence + というのは", "Casual: 〜っていうのは / 〜って"],
    explanation: [
      "After a noun, というのは holds the word up as a topic in order to define it or say something general about it: パソコンというのはパーソナルコンピューターのことだ, \"pasokon\" means a personal computer. It is close to \"the thing we call …\".",
      "After a whole sentence, it turns that sentence into the topic: 彼が会社をやめるというのは本当ですか, is it true that he's leaving the company? という shows that the content is something said, heard or thought.",
    ],
    notes: [
      "A definition with というのは normally ends in ことだ, ものだ or 意味だ. In writing, 〜とは does the same job.",
      "At the start of a sentence, というのは can mean \"the reason is …\". That is a different use.",
    ],
    accept: { というのは: ["っていうのは"], 216049: ["っていうのは", "とは"] },
    match: { before: [(t) => t.pos !== "記号"], blank: [word("という"), word("の"), particle("は")] },
    choices: ["というのに", "というので", "というほど"],
    prefer: [120528, 216049, 150870, 235262, 7838822, 189201, 76672, 196507],
  },
];
