import { all, any, aux, base, END, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, textOf, type GrammarSource } from "../source";

/** The たら or だら of a verb, adjective or だ. */
const tara: Pred = (t) => t.pos === "助動詞" && (t.s === "たら" || t.s === "だら");
/** Agrees options in た or て with the verb: 飲んだら → だのに. */
const voiced = (answer: Tok[], options: string[]) =>
  answer[0].s.startsWith("だ") ? options.map((o) => o.replace(/^た/, "だ").replace(/^て/, "で")) : options;

const da = aux("だ", "だ");
const desu = aux("です", "です");
/** だ, です and their other forms, as after よう and みたい. */
const copula = aux("だ");
const adjective: Pred = (t) => t.pos === "形容詞" || t.d1 === "形容動詞語幹";

/** The れる / られる ending. */
const reru: Pred = (t) => t.pos === "動詞" && t.d1 === "接尾" && (t.base === "れる" || t.base === "られる");
/** The せる / させる ending. */
const seru: Pred = (t) => t.pos === "動詞" && t.d1 === "接尾" && (t.base === "せる" || t.base === "させる");
const masu = aux("ます", "ます");
const mashi = aux("ます", "まし");
const teEnd: Pred = (t) => t.pos === "助詞" && t.d1 === "接続助詞" && t.s === "て";
const inForm = (p: Pred, form: string): Pred => all(p, (t) => t.form === form);

/** What each ending turns into in the negative. */
const negatives: Record<string, string> = { た: "なかった", ました: "ませんでした", ます: "ません", る: "ない", て: "ないで" };
/**
 * Splits an answer such as させられた into its voice (させられ) and its
 * ending (た), and gives the same ending on other voices.
 */
function voices(answer: Tok[], others: (longForm: boolean) => string[]): string[] {
  const text = textOf(answer);
  const ending = /(ました|ます|た|て|る)$/.exec(text)![1];
  const voice = text.slice(0, -ending.length);
  // させる and られる follow 食べる-type verbs; せる and れる the rest.
  const longForm = voice.startsWith("させ") || voice.startsWith("られ");
  return [...others(longForm).map((v) => v + ending), voice + negatives[ending]];
}

export const points: GrammarSource[] = [
  {
    slug: "kata-how-to",
    title: "〜方 (way of doing)",
    meaning: "how to …; the way of doing …",
    formation: ["Verb stem (the part before ます) + 方", "Noun + の + する-verb's し + 方 (勉強のし方)"],
    explanation: [
      "方, read かた, turns a verb into a noun meaning the way to do it. Take the verb's stem and add 方: 書きます becomes 書き方, how to write.",
      "The result is a noun, so what was the verb's object is now linked with の, not を: 漢字を書く (to write kanji), but 漢字の書き方 (how to write kanji).",
      "It can mean the method, as in 箱の開け方 (how to open the box), or somebody's manner, as in トムの歩き方 (the way Tom walks).",
    ],
    notes: ["The same kanji is read ほう in 〜たほうがいい (had better), which is a different pattern."],
    match: { before: [stem], blank: [all(word("方"), pos("名詞", "接尾"))] },
    en: /\b(how|way)\b/i,
    choices: ["こと", "たい", "すぎ"],
    prefer: [2048918, 7427369, 9271828, 182109, 232764, 3565331, 227865, 222790],
  },
  {
    slug: "to-conditional",
    title: "〜と (whenever, if)",
    meaning: "when, whenever, if: what always or naturally follows",
    formation: ["Verb, dictionary form + と", "Verb, 〜ない form + と", "い-adjective + と", "Noun / な-adjective + だと"],
    explanation: [
      "と says that once the first thing happens, the second follows as a matter of course: 春になると、花が咲く, when spring comes, the flowers bloom. It suits nature, machines, directions and habits.",
      "The word before と stays in the present, even when the whole sentence is about the past. With a past ending it often means \"when I did that, I found …\": 外に出ると、雪だった, when I went outside, it was snowing.",
      "With 〜ない it makes a warning: 急がないと、遅れるよ, if you don't hurry, you'll be late.",
    ],
    notes: ["The second half can't be a request, an invitation or something you want to do. For those, use 〜たら: 駅に着いたら、電話してください, call me when you get to the station."],
    match: { before: [any(verb, aux("ない"))], blank: [particle("と", "接続助詞")] },
    en: /\b(when|whenever|if|after|and|or)\b/i,
    choices: ["ば", "たら", "ても"],
    prefer: [10996884, 187252, 11444719, 11591642, 11038976, 11683068, 10932044, 222764],
  },
  {
    slug: "ba",
    title: "〜ば",
    meaning: "if … (then)",
    formation: [
      "Verb: change the final -u sound to -e + ば (行く → 行けば, 食べる → 食べれば, する → すれば, 来る → 来れば)",
      "い-adjective: drop い + ければ (安い → 安ければ; いい → よければ)",
      "Negative: 〜ない → 〜なければ",
    ],
    explanation: [
      "ば sets a condition: if this is met, the rest follows. 薬を飲めば、よくなります, if you take the medicine, you'll get better. The stress is on the condition, on what it takes to get the result.",
      "With a question word it asks what would do the trick: どう行けばいいですか, how should I go?",
      "In the pair 〜ば〜ほど it means \"the more …, the more …\": 見れば見るほど好きになる, the more I look at it, the more I like it.",
    ],
    notes: ["When an action verb comes before ば, a request or invitation after it usually sounds wrong; use 〜たら instead. After ある, a negative or an adjective it's fine: 時間があれば、来てください, please come if you have time."],
    match: { before: [(t) => t.form === "仮定形"], blank: [particle("ば", "接続助詞")] },
    require: (toks) => !toks.some((t) => ["いい", "よい", "良い", "なる", "いける", "ほど"].includes(t.base)),
    en: /\bif\b/i,
    choices: ["と", "なら", "のに"],
    prefer: [223361, 1326122, 9032758, 214769, 149532, 193655, 8672712, 4948],
  },
  {
    slug: "tara",
    title: "〜たら",
    meaning: "if; when; once … has happened",
    formation: ["Plain past (〜た form) + ら", "Verb: 行ったら, 飲んだら", "い-adjective: 安かったら", "Noun / な-adjective: 雨だったら", "Negative: 行かなかったら"],
    explanation: [
      "たら is the most useful \"if\" in conversation. The first thing has to be complete before the second happens, so it covers both \"if\" and \"when\": 雨が降ったら、行きません, if it rains, I won't go; 家に帰ったら、電話します, I'll phone when I get home.",
      "Unlike 〜と, it can be followed by anything, including requests, plans and invitations.",
      "When the second half is in the past, たら means \"when I did that, …\" and what follows is something you discovered or didn't plan: 窓を開けたら、鳥がいた, when I opened the window, there was a bird.",
    ],
    notes: ["Add もし at the start to make it clear you mean \"if\" and not \"when\"."],
    match: { blank: [tara], after: [not(any(word("どう", "いかが", "いい", "よい", "良い", "よかっ", "良かっ", "なあ", "なぁ", "な"), pos("記号", "一般")))] },
    en: /\b(if|when|once|after|as soon as)\b/i,
    choices: (answer) => voiced(answer, ["たまま", "たのに", "たり"]),
    prefer: [80357, 9819083, 9737004, 189679, 10023950, 7422811, 169184, 11700168],
  },
  {
    slug: "nara",
    title: "〜なら",
    meaning: "if it's the case that …; as for …",
    formation: ["Noun / な-adjective + なら", "Plain form of a verb or い-adjective (+ の / ん) + なら"],
    explanation: [
      "なら picks up something you've just heard or can see and says what follows from it: 京都へ行くなら、春がいいですよ, if you're going to Kyoto, spring is good. It often gives advice, an offer or a decision.",
      "After a noun it can also mean \"if it's … you're talking about\": 本なら、あそこにあります, if it's the book you want, it's over there.",
      "Time works differently from 〜たら. 行ったら means \"once you've gone\", but 行くなら means \"if you're going\", so the advice can be about something to do before you leave.",
    ],
    notes: ["Never put だ before なら: 雨なら, not 雨だなら."],
    match: { before: [any(noun, dictionaryForm, all(pos("形容詞"), (t) => t.form === "基本形"))], blank: [aux("だ", "なら")] },
    en: /\bif\b/i,
    choices: ["たら", "ば", "のに"],
    prefer: [3523974, 193422, 10303099, 9949535, 3033030, 1166624, 12599036, 2869681],
    readings: { 10303099: { 行っ: "いっ" } },
  },
  {
    slug: "tara-dou",
    title: "〜たらどう",
    meaning: "why don't you …? how about …ing?",
    formation: ["Verb 〜た form + らどう (+ ですか)", "More polite: 〜たらいかがですか"],
    explanation: [
      "This suggests something to the other person. Literally it asks \"how would it be if you did …?\": 先生に聞いたらどうですか, why don't you ask the teacher?",
      "It's advice for the listener, not an invitation to do something together. To invite someone, use 〜ませんか or 〜ましょう.",
      "With friends, 〜たらどう？ or just 〜たら？ is enough: 少し寝たら？, why don't you get some sleep?",
    ],
    notes: ["Depending on the tone it can sound impatient, like \"why don't you just …?\". 〜たほうがいいですよ states your advice; 〜たらどうですか leaves it as a question."],
    accept: { たらどう: ["たらいかが", "てはどう", "てはいかが"], だらどう: ["だらいかが", "ではどう", "ではいかが"], 203406: ["てはどう"] },
    match: { before: [verb], blank: [tara, word("どう")], after: [any(aux("です"), copula, (t) => t.pos === "記号", particle("か"))] },
    en: /why (don't|not)|how about|should|better/i,
    choices: (answer) => voiced(answer, ["たことがある", "たまま", "たばかり"]),
    prefer: [202791, 118518, 171559, 217152, 203406, 9966058, 230495, 146865],
  },
  {
    slug: "kamoshirenai",
    title: "〜かもしれない",
    meaning: "might, may, maybe",
    formation: ["Plain form of a verb or い-adjective + かもしれない", "Noun / な-adjective + かもしれない (no だ)", "Polite: 〜かもしれません"],
    explanation: [
      "かもしれない says something is possible, without claiming it's likely: 明日は雪が降るかもしれない, it might snow tomorrow. It literally means \"it can't be known whether …\".",
      "What comes before it can be past, present or negative: もう帰ったかもしれない (he may have gone home already), 来ないかもしれない (she might not come).",
      "The ending itself is always negative in form, but the meaning isn't. In casual speech it's often cut to かも: 雨かも, might be rain.",
    ],
    notes: ["でしょう and だろう are more confident (\"probably\"). かもしれない leaves it open."],
    match: [
      { blank: [word("かも"), all(verb, base("しれる", "知れる")), aux("ない", "ない")] },
      { blank: [word("かも"), all(verb, base("しれる", "知れる")), aux("ます", "ませ"), aux("ん")] },
    ],
    en: /\b(may|might|maybe|perhaps|could|possibly)\b/i,
    choices: (answer) =>
      textOf(answer).endsWith("ん") ? ["はずがありません", "つもりはありません", "ほうがいいです"] : ["はずがない", "つもりはない", "ほうがいい"],
    prefer: [171924, 1071232, 11792756, 189820, 234338, 204851, 8603104, 12597045],
  },
  {
    slug: "hazu",
    title: "〜はず",
    meaning: "should be, is expected to, must be",
    formation: ["Plain form of a verb or い-adjective + はず (+ だ / です)", "な-adjective + な + はず", "Noun + の + はず"],
    explanation: [
      "はず says you have a good reason to expect something: a plan, a rule, or simple logic. 電車は九時に来るはずです, the train should come at nine (that's what the timetable says).",
      "It's \"should\" in the sense of expecting, never of duty. \"You should study\" is advice, so it needs 〜たほうがいい, not はず.",
      "When things turn out differently, use はずだった or はずなのに: 今日は休みのはずなのに, today was supposed to be a day off.",
    ],
    notes: ["You don't use はず for your own decisions. \"I'm going to go tomorrow\" is 行くつもりです, not 行くはずです."],
    match: { blank: [all(word("はず"), pos("名詞", "非自立"))], after: [any(da, desu)] },
    en: /\b(should|must|ought|supposed|expected|has to|sure)\b/i,
    choices: ["つもり", "ため", "まま"],
    prefer: [198131, 8877765, 11173182, 110575, 10221027, 9958101, 11814487, 10668415],
  },
  {
    slug: "hazu-ga-nai",
    title: "〜はずがない",
    meaning: "cannot possibly be; there's no way that",
    formation: ["Plain form of a verb or い-adjective + はずがない", "な-adjective + な + はずがない", "Noun + の / である + はずがない"],
    explanation: [
      "はずがない rejects an idea completely: going by what you know, it can't be so. 彼がそんなことを言うはずがない, he can't possibly say such a thing. The polite form is はずがありません.",
      "Compare it with a negative before はず. 来ないはずだ means \"I expect he won't come\"; 来るはずがない means \"there's no way he'll come\", which is much stronger.",
      "To talk about the past, put the verb before はず in the past: 見たはずがない, he can't have seen it.",
    ],
    notes: ["You'll also meet はずはない, and in conversation はずない, with the same meaning."],
    accept: { はずがない: ["はずはない", "わけがない", "わけはない"] },
    match: { blank: [all(word("はず"), pos("名詞", "非自立")), particle("が"), all(base("ない"), (t) => t.s === "ない")] },
    en: /\b(can't|cannot|can not|impossible|no way)\b/i,
    choices: ["かもしれない", "はずだ", "ことがある"],
    prefer: [204393, 11692639, 120848, 120980, 218084, 196230, 229616, 119528],
  },
  {
    slug: "sou-looks",
    title: "〜そう (looks …)",
    meaning: "looks …; looks as if it's about to …",
    formation: [
      "い-adjective without い + そう (おいしい → おいしそう)",
      "な-adjective + そう (元気そう)",
      "Verb stem + そう (落ちます → 落ちそう)",
      "Irregular: いい → よさそう, ない → なさそう",
    ],
    explanation: [
      "This そう gives an impression from what you can see. Looking at a cake you haven't tasted, you say おいしそう, it looks delicious.",
      "After a verb it means something seems about to happen, or likely to: 落ちそうだ, it's about to fall.",
      "The result works like a な-adjective: そうな before a noun (高そうな車, an expensive-looking car) and そうに before a verb (楽しそうに歌う, to sing happily).",
    ],
    notes: [
      "Don't use it for what is plain to see, such as きれい or 赤い: you can see those directly, so there's nothing to guess.",
      "It's a different word from the そうだ that reports news. おいしそうだ is \"it looks tasty\"; おいしいそうだ, with the い kept, is \"I hear it's tasty\".",
    ],
    match: { before: [any(stem, adjective)], blank: [all(word("そう"), pos("名詞", "接尾"))], after: [any(da, desu, aux("だ", "だっ"), aux("です", "でし"), word("に"))] },
    en: /\b(look|looks|looked|seem|seems|seemed|about to|going to)\b/i,
    choices: (_, sentence) => {
      const i = sentence.findIndex((t) => t.s === "そう" && t.d1 === "接尾");
      const before = sentence[i - 1];
      if (before?.pos === "動詞") return ["すぎ", "方", "たい"];
      return before?.pos === "形容詞" ? ["すぎ", "さ", "くて"] : ["すぎ", "さ", "で"];
    },
    prefer: [10617525, 11189530, 231316, 9859012, 118383, 9753986, 11490233, 2505738],
  },
  {
    slug: "sou-da-hearsay",
    title: "〜そうだ (I hear)",
    meaning: "I hear that …; they say that …",
    formation: ["Plain form of a verb or い-adjective + そうだ / そうです", "Noun / な-adjective + だ + そうだ / そうです"],
    explanation: [
      "Put そうだ after a complete plain sentence to pass on something you heard or read: 明日は雨だそうです, I hear it's going to rain tomorrow. You're reporting it, not giving your own opinion.",
      "The source, if you mention it, usually comes first with によると or によれば: 新聞によると, according to the newspaper.",
      "The tense and the negative go before そうだ, never on it: 来なかったそうだ, I hear he didn't come.",
    ],
    notes: ["Look at what comes before そう. 降るそうだ (dictionary form) is \"I hear it will rain\"; 降りそうだ (stem) is \"it looks like rain\". Nouns need だ here: 雨だそうだ."],
    accept: { そうだ: ["とのことだ", "ということだ"], そうです: ["とのことです", "ということです"] },
    match: { blank: [all(word("そう"), pos("名詞", "特殊")), any(da, desu)], after: [END] },
    en: /\b(hear|heard|say|says|said|according)\b/i,
    choices: (answer) => ["はず", "つもり", "から"].map((o) => o + answer[1].s),
    prefer: [110816, 145155, 2188160, 118372, 137744, 109261, 92039, 112093],
  },
  {
    slug: "you-da",
    title: "〜ようだ",
    meaning: "it seems, it appears (judging from what I can tell)",
    formation: ["Plain form of a verb or い-adjective + ようだ / ようです", "な-adjective + な + ようだ", "Noun + の + ようだ"],
    explanation: [
      "ようだ gives a judgement you've made from evidence: what you see, hear, feel or know. 誰もいないようだ, there doesn't seem to be anyone here (it's dark and nobody answers).",
      "It goes a step further than 〜そう. おいしそう is a first impression from the look of the food; おいしいようだ is a conclusion, perhaps because everyone is having a second helping.",
      "It can also compare: 夢のようだ, it's like a dream. That use has its own point, 〜のような / 〜のように.",
    ],
    notes: ["ようだ sounds careful and suits writing or polite speech. In conversation みたいだ does the same job, but attaches directly to a noun: 雨のようだ, 雨みたいだ."],
    accept: { 203228: ["みたい"], 141531: ["みたい"] },
    match: { blank: [all(word("よう"), (t) => t.d2 === "助動詞語幹")], after: [any(da, desu, aux("だ", "だっ"), aux("です", "でし"))] },
    en: /\b(seem|seems|seemed|appear|appears|appeared|look|looks|looked)\b/i,
    choices: ["つもり", "ため", "まま"],
    prefer: [2098580, 114724, 230472, 9784608, 6832809, 203228, 229477, 141531],
  },
  {
    slug: "mitai",
    title: "〜みたい",
    meaning: "looks like, seems; like … (casual)",
    formation: ["Noun / な-adjective + みたい (no の, な or だ)", "Plain form of a verb or い-adjective + みたい", "Before a noun: みたいな; before a verb or adjective: みたいに"],
    explanation: [
      "みたい is the everyday spoken version of ようだ. It says what something seems to be, or compares it with something: 猫みたい, it's like a cat; 誰もいないみたいだ, it looks like nobody's here.",
      "It attaches straight to a noun: 夢みたい, where ようだ would need の (夢のようだ).",
      "It behaves like a な-adjective, so 子供みたいな人 is \"a person who's like a child\" and 子供みたいに泣く is \"to cry like a child\".",
    ],
    notes: ["Don't confuse it with 見たい or 〜てみたい (want to see, want to try): 食べてみたい is \"I'd like to try eating it\"."],
    match: { blank: [all(word("みたい"), pos("名詞", "非自立"))] },
    en: /\b(like|seem|seems|seemed|look|looks|looked)\b/i,
    choices: (_, sentence) => {
      const i = sentence.findIndex((t) => t.s === "みたい" && t.d1 === "非自立");
      return sentence[i - 1]?.pos === "名詞" ? ["よう", "そう", "はず"] : ["ところ", "ため", "まま"];
    },
    prefer: [8588611, 195147, 10716291, 8950295, 10155828, 1097545, 1318559, 189327],
  },
  {
    slug: "rashii",
    title: "〜らしい",
    meaning: "it seems, I hear; typical of …",
    formation: ["Plain form of a verb or い-adjective + らしい", "Noun / な-adjective + らしい (no だ)"],
    explanation: [
      "らしい says that something seems to be true, usually because of what you've heard or read: あの店は安いらしい, apparently that shop is cheap. You're not certain, and you're not taking responsibility for it.",
      "After a noun it has a second meaning, \"just like … should be\": 春らしい天気, real spring weather; 彼らしい, that's just like him.",
      "It sits between its neighbours. 〜そうだ passes on a report as you heard it; 〜ようだ and 〜みたい rest on your own observation; らしい leans on information from outside.",
    ],
    notes: ["子供らしい is said of a child who's nicely childlike. 子供みたい says someone is like a child, usually someone who isn't one."],
    match: { blank: [aux("らしい", "らしい")] },
    en: /\b(seem|seems|seemed|appear|appears|apparently|hear|heard|say|typical)\b/i,
    choices: ["ところだ", "ままだ", "からだ"],
    prefer: [212993, 103832, 116105, 206024, 187961, 111703, 113255, 212368],
    skip: [224688],
  },
  {
    slug: "no-you-na",
    title: "〜のような / 〜のように",
    meaning: "like, similar to; such as",
    formation: ["Noun + の + ような + Noun", "Noun + の + ように + verb or adjective"],
    explanation: [
      "Use these to compare one thing with another. ような describes a noun: 夢のような話, a story like a dream. ように describes how something is done or how it is: 鳥のように飛ぶ, to fly like a bird.",
      "The choice depends only on what comes next. Before a noun it's ような; before a verb or adjective it's ように. So \"to look like\" is 〜のように見える.",
      "〜のような can also give an example: 東京のような大きい町, a big city such as Tokyo.",
    ],
    notes: ["In casual speech みたいな and みたいに do the same job without の: 鳥みたいに飛ぶ."],
    match: [
      { before: [particle("の")], blank: [all(word("よう"), (t) => t.d2 === "助動詞語幹"), aux("だ", "な")] },
      { before: [particle("の")], blank: [all(word("よう"), (t) => t.d2 === "助動詞語幹"), word("に")] },
    ],
    en: /\b(like|as|such)\b/i,
    choices: (answer) => (textOf(answer).endsWith("な") ? ["ように", "ための", "ままの"] : ["ような", "ために", "ままに"]),
    prefer: [7577101, 12296469, 1078800, 143971, 2256949, 8715917, 125807, 159097],
  },
  {
    slug: "passive",
    title: "〜れる / 〜られる (passive)",
    meaning: "is done, was done (to someone or something)",
    formation: [
      "行く-type verbs: 〜ない form without ない + れる (書く → 書かれる)",
      "食べる-type verbs: stem + られる (ほめる → ほめられる)",
      "する → される; 来る → 来られる (こられる)",
      "The person who does it takes に (for the maker of a book, building or invention, によって)",
    ],
    explanation: [
      "The passive looks at an action from the side of whoever or whatever it happens to: 先生がトムをほめた (the teacher praised Tom) becomes トムは先生にほめられた (Tom was praised by the teacher).",
      "For things made or done in general, nobody needs to be named: この本は英語で書かれている, this book is written in English.",
      "Japanese also uses the passive when something unwelcome happens to you, and the object keeps を: 私は財布を盗まれた, I had my wallet stolen.",
    ],
    notes: [
      "A passive verb conjugates like 食べる: 書かれます, 書かれた, 書かれて.",
      "For 食べる-type verbs and 来る, the passive looks exactly like the potential (can do). に after the person and the context tell you which it is.",
    ],
    match: [
      { before: [inForm(all(verb, not(seru)), "未然形")], blank: [reru, ta] },
      { before: [inForm(all(verb, not(seru)), "未然レル接続")], blank: [reru, ta] },
      { before: [all(verb, not(seru))], blank: [reru, mashi, ta] },
      { before: [all(verb, not(seru))], blank: [reru, masu] },
      { before: [all(verb, not(seru))], blank: [reru, teEnd] },
      { before: [all(verb, not(seru))], blank: [inForm(reru, "基本形")] },
    ],
    en: /\b(is|are|was|were|be|been|being|had|got)\b.*\b(by|made|written|built|invited|used|stolen|called|known|held|served|broken|scolded|praised|asked|told)\b/i,
    choices: (answer) => voices(answer, (long) => (long ? ["させ", "させられ"] : ["せ", "せられ"])),
    prefer: [155458, 160340, 219533, 11561345, 12072957, 2734221, 12072975, 202267],
  },
  {
    slug: "causative",
    title: "〜せる / 〜させる",
    meaning: "make someone do …; let someone do …",
    formation: [
      "行く-type verbs: 〜ない form without ない + せる (飲む → 飲ませる)",
      "食べる-type verbs: stem + させる (食べる → 食べさせる)",
      "する → させる; 来る → 来させる (こさせる)",
      "The person made or allowed to act takes に or を",
    ],
    explanation: [
      "The causative says that one person gets another to do something. The subject is the one behind it, not the one who acts: 母は私に野菜を食べさせた, my mother made me eat vegetables.",
      "The same form covers \"make\" and \"let\", and the situation decides which. Followed by 〜てあげる, 〜てくれる or 〜てやる it's clearly \"let\": 子供を遊ばせてあげた, I let the children play.",
      "If the verb has its own object with を, the person takes に (弟に車を洗わせた, I made my brother wash the car). If it hasn't, the person usually takes を (弟を行かせた, I made my brother go).",
    ],
    notes: ["It implies that you have some power over the other person, so don't use it for asking a favour of a friend or someone above you. For those, use 〜てもらう."],
    match: [
      { before: [verb], blank: [seru, ta] },
      { before: [verb], blank: [seru, mashi, ta] },
      { before: [verb], blank: [seru, masu] },
      { before: [verb], blank: [seru, teEnd] },
      { before: [verb], blank: [inForm(seru, "基本形")] },
    ],
    en: /\b(make|makes|made|let|lets|have him|have her|had)\b/i,
    // Not せられた: 行かせられた can also mean "was able to make (someone) go".
    choices: (answer) => voices(answer, (long) => (long ? ["られ", "させすぎ"] : ["れ", "せすぎ"])),
    prefer: [82951, 2271277, 138033, 168466, 152771, 96991, 106145, 8966091, 105933],
  },
  {
    slug: "causative-passive",
    title: "〜させられる",
    meaning: "be made to do; be forced to do",
    formation: [
      "食べる-type verbs: stem + させられる (食べる → 食べさせられる)",
      "行く-type verbs: 〜ない form without ない + せられる, usually shortened to される (待つ → 待たせられる → 待たされる)",
      "する → させられる; 来る → 来させられる (こさせられる)",
      "The person who forces you takes に",
    ],
    explanation: [
      "This is the causative (make someone do) put into the passive, so the subject is the one who is made to act: 私は母に野菜を食べさせられた, I was made to eat vegetables by my mother. It normally suggests you didn't want to.",
      "For 行く-type verbs the short form is the one you'll hear most: 一時間待たされた, I was kept waiting for an hour. Verbs ending in す, such as 話す, have only the long form: 話させられる.",
      "With words for feelings it means something makes you feel that way, whether you like it or not: びっくりさせられた, it gave me a surprise.",
    ],
    notes: ["Keep three forms apart: 食べさせた (made someone eat), 食べられた (was eaten), 食べさせられた (was made to eat)."],
    match: [
      { before: [verb], blank: [seru, reru, ta] },
      { before: [verb], blank: [seru, reru, mashi, ta] },
      { before: [verb], blank: [seru, inForm(reru, "基本形")] },
      // Short forms: kuromoji reads 待たされる as 待たす + れる.
      { before: [all(verb, base("待たす", "読ます", "歌わす", "働かす", "行かす", "飲ます"), (t) => t.s.endsWith("さ"))], blank: [reru, ta] },
    ],
    en: /\b(made|make|makes|forced|compelled|had to|kept)\b/i,
    choices: (answer) => {
      if (reru(answer[0])) return ["なかった", "れなかった", "れたかった"];
      return voices(answer, (long) => (long ? ["させ", "られ"] : ["せ", "れ"]));
    },
    prefer: [11846442, 109603, 113243, 113270, 152865, 155653, 110615, 175179],
    skip: [119060, 119070, 12528425, 7798738],
  },
];
