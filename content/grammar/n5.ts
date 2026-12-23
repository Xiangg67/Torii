/**
 * N5 Grammar Points: Torii's own explanations (ADR 0006: Drafts until a
 * tutor reviews them). Each says which words of a Tatoeba sentence to blank
 * out, and gives wrong options that the English translation rules out.
 *
 * A slug becomes a Card ID (grammar:<slug>, ADR 0007): never rename one.
 */
import {
  all,
  any,
  aux,
  base,
  END,
  noun,
  not,
  particle,
  pos,
  verb,
  word,
  type Pred,
  type Tok,
} from "../../scripts/content/grammarEngine";
import { te, type GrammarSource } from "./source";

const masu = aux("ます", "ます");
const desuEnd = aux("です", "です");
const politeEnd: Pred = any(aux("です"), aux("ます"));
const finalVerb = (toks: Tok[]) => [...toks].reverse().find((t) => t.pos === "動詞" && t.d1 === "自立");
const negative = (toks: Tok[]) => toks.some((t) => (t.pos === "助動詞" && (t.base === "ない" || t.base === "ん")) || (t.pos === "形容詞" && t.base === "ない"));

/** い-adjective forms from its dictionary form, e.g. 寒い → 寒かった, 寒くない. */
function adjectiveForms(answer: Tok[]): Record<"plain" | "past" | "negative" | "pastNegative", string> {
  const dict = answer[0].base;
  const stem = dict.slice(0, -1);
  // よい's forms are よかった, よくない, but its plain form is usually いい.
  return { plain: dict === "よい" ? "いい" : dict, past: `${stem}かった`, negative: `${stem}くない`, pastNegative: `${stem}くなかった` };
}

export const n5Grammar: GrammarSource[] = [
  {
    slug: "wa-topic",
    title: "は (topic)",
    meaning: "as for …; marks what the sentence is about",
    formation: ["Noun + は"],
    explanation: [
      "は sets the topic: it tells the listener what you are about to say something about. Everything after it is a comment on that topic. 私は学生です is literally \"as for me, (I) am a student\".",
      "As a particle it is written は but pronounced わ. Once a topic is clear, Japanese speakers often drop it, so you'll hear plenty of sentences with no は at all.",
    ],
    notes: ["は and が both often translate as nothing in English. Start with は for \"what this sentence is about\"; が comes later."],
    match: { before: [noun], blank: [particle("は", "係助詞")] },
    choices: ["を", "に", "で"],
  },
  {
    slug: "desu",
    title: "〜です",
    meaning: "is, am, are (polite)",
    formation: ["Noun + です", "な-adjective + です", "い-adjective + です"],
    explanation: [
      "です ends a polite sentence that says what something is, or what it's like. It doesn't change for I, you, he or they: 学生です can mean \"I'm a student\" or \"She's a student\", depending on context.",
      "After a noun, です works like \"is\". After an い-adjective (高いです), it adds politeness only: the adjective already carries the meaning.",
    ],
    match: { before: [noun], blank: [desuEnd], after: [END] },
    choices: ["でした", "じゃありません", "ます"],
  },
  {
    slug: "ka-question",
    title: "〜か (question)",
    meaning: "turns a polite sentence into a question",
    formation: ["…です + か", "…ます + か"],
    explanation: [
      "Put か at the end of a polite sentence and it becomes a yes-no question. Nothing else changes: no word order swap, no extra verb. 学生です (… is a student) becomes 学生ですか (Is … a student?).",
      "With a question word such as 何 (what) or どこ (where), か still closes the sentence: 何ですか means \"What is it?\". In writing, か usually ends with 。 rather than a question mark.",
    ],
    match: { before: [politeEnd], blank: [particle("か", "終助詞")], after: [END] },
    en: /\?\s*$/,
    choices: ["よ", "を", "に"],
  },
  {
    slug: "no-possessive",
    title: "の (of, 's)",
    meaning: "links two nouns: the first describes or owns the second",
    formation: ["Noun + の + Noun"],
    explanation: [
      "の joins two nouns so that the first one says something about the second. Often it's possession (私の本, my book), but it can also be what something is about, made of or belongs to: 日本語の本 is a book about Japanese.",
      "The order is the reverse of English \"of\": the describing noun comes first, the main noun last.",
    ],
    match: { before: [noun], blank: [particle("の", "連体化")], after: [noun] },
    choices: ["を", "が", "で"],
  },
  {
    slug: "mo-also",
    title: "も (also, too)",
    meaning: "also; too; (with a negative) not … either",
    formation: ["Noun + も"],
    explanation: [
      "も means \"also\". It takes the place of は, が or を: you never say はも or をも. 私も学生です means \"I'm a student too\".",
      "With a negative verb, も means \"not … either\": 私も行きません, I'm not going either.",
    ],
    match: { before: [noun], blank: [particle("も", "係助詞")] },
    en: /\b(too|also|either|as well)\b/i,
    choices: ["は", "を", "で"],
  },
  {
    slug: "ja-arimasen",
    title: "〜じゃありません",
    meaning: "is not, am not, are not (polite)",
    formation: ["Noun + じゃありません", "Noun + ではありません"],
    explanation: [
      "This is the negative of です. じゃありません is the everyday spoken form; ではありません is the same thing, a little more careful, and common in writing.",
      "You'll also hear じゃないです, which means the same and is just as polite in casual conversation.",
    ],
    accept: { ではありません: ["じゃありません", "ではないです", "じゃないです"] },
    match: [
      { before: [noun], blank: [particle("じゃ"), base("ある"), aux("ます", "ませ"), aux("ん")], after: [END] },
      { before: [noun], blank: [any(particle("で"), aux("だ", "で")), particle("は", "係助詞"), base("ある"), aux("ます", "ませ"), aux("ん")], after: [END] },
    ],
    choices: ["です", "でした", "ます"],
  },
  {
    slug: "deshita",
    title: "〜でした",
    meaning: "was, were (polite)",
    formation: ["Noun + でした", "な-adjective + でした"],
    explanation: [
      "でした is the past form of です: 雨でした, it was rainy. Like です, it's the same for every person.",
      "い-adjectives don't use でした for the past. They change themselves instead (寒かったです); see 〜かった.",
    ],
    match: { before: [noun], blank: [aux("です", "でし"), aux("た")], after: [END] },
    choices: ["です", "じゃありません", "ました"],
  },
  {
    slug: "arimasu-imasu",
    title: "あります / います",
    meaning: "there is; to have; to be (somewhere)",
    formation: ["Thing + が + あります", "Person or animal + が + います"],
    explanation: [
      "Both say that something exists or is somewhere. あります is for things that don't move by themselves: books, buildings, plans. います is for people and animals.",
      "So 猫がいます (there's a cat) but 本があります (there's a book). あります also means \"to have\": 時間があります, I have time.",
    ],
    match: { before: [particle("が")], blank: [all(verb, base("ある", "いる")), masu], after: [END] },
    choices: (answer) => (answer[0].base === "ある" ? ["います", "です", "します"] : ["あります", "です", "します"]),
  },
  {
    slug: "ni-location",
    title: "に (where something is)",
    meaning: "in, at, on: the place where something exists",
    formation: ["Place + に + あります / います"],
    explanation: [
      "With あります and います, に marks where the thing or person is: 部屋に猫がいます, there's a cat in the room.",
      "Don't confuse it with で, which marks where an action happens. Being somewhere takes に; doing something somewhere takes で.",
    ],
    match: { before: [all(noun, not(word("前", "時", "後", "日", "年", "月")))], blank: [particle("に", "格助詞")] },
    require: (toks) => ["ある", "いる"].includes(finalVerb(toks)?.base ?? "") && !toks.some((t, i) => (t.s === "こと" || t.s === "事") && toks[i + 1]?.s === "が"),
    choices: ["で", "を", "へ"],
  },
  {
    slug: "wo-object",
    title: "を (object)",
    meaning: "marks what an action is done to",
    formation: ["Noun + を + Verb"],
    explanation: [
      "を marks the direct object: the thing being eaten, read, bought or watched. パンを食べます, (I) eat bread.",
      "It's written with the old kana を but pronounced お. When you type it, enter \"wo\".",
    ],
    match: { before: [noun], blank: [particle("を", "格助詞")] },
    choices: ["が", "で", "へ"],
  },
  {
    slug: "ni-time",
    title: "に (at a time)",
    meaning: "at, on: a specific time",
    formation: ["Time + に"],
    explanation: [
      "に after a clock time, a day of the week or a date says when something happens: 七時に起きます, (I) get up at seven.",
      "Words that are relative to now, such as 今日 (today), 明日 (tomorrow) or 毎朝 (every morning), don't take に.",
    ],
    match: { before: [(t) => (t.s === "時" || t.s === "半") && t.d1 === "接尾" || /曜日$/.test(t.s)], blank: [particle("に", "格助詞")] },
    choices: ["で", "を", "が"],
  },
  {
    slug: "he-direction",
    title: "へ (towards)",
    meaning: "to, towards: the direction of movement",
    formation: ["Place + へ + 行きます / 来ます / 帰ります"],
    explanation: [
      "へ marks where someone is heading: 学校へ行きます, (I) go to school. As a particle it's written へ but pronounced え.",
      "に can often replace へ with movement verbs. へ puts a little more weight on the direction; に on the arrival point.",
    ],
    accept: { へ: ["に"] },
    match: { before: [noun], blank: [particle("へ", "格助詞")] },
    choices: ["を", "で", "が"],
  },
  {
    slug: "de-place-means",
    title: "で (where, by what means)",
    meaning: "at, in: where an action happens; by, with: how it's done",
    formation: ["Place + で + Verb", "Tool or transport + で + Verb"],
    explanation: [
      "で marks the place where an action happens: 図書館で勉強します, (I) study at the library.",
      "It also marks the means: バスで行きます, (I) go by bus; 日本語で話します, (we) talk in Japanese.",
    ],
    match: { before: [noun], blank: [particle("で", "格助詞")] },
    require: (toks) => !["ある", "いる", "なる"].includes(finalVerb(toks)?.base ?? ""),
    choices: ["を", "が", "へ"],
  },
  {
    slug: "to-with",
    title: "と (and, with)",
    meaning: "and (joining nouns); with (someone)",
    formation: ["Noun + と + Noun", "Person + と + Verb"],
    explanation: [
      "Between nouns, と means \"and\" and gives a complete list: パンと卵, bread and eggs (and nothing else).",
      "After a person, と means \"together with\": 友達と映画を見ました, (I) watched a film with a friend.",
    ],
    match: { before: [noun], blank: [(t) => t.pos === "助詞" && t.s === "と" && (t.d1 === "並立助詞" || t.d1 === "格助詞") && t.d2 !== "引用"] },
    en: /\b(and|with)\b/i,
    choices: ["を", "で", "へ"],
  },
  {
    slug: "ya-etc",
    title: "や (and so on)",
    meaning: "… and … (among other things)",
    formation: ["Noun + や + Noun"],
    explanation: [
      "や lists examples without claiming the list is complete: りんごやバナナを買いました, (I) bought apples, bananas and so on.",
      "Use と when the list is exactly those things, and や when they're just examples.",
    ],
    match: { before: [noun], blank: [particle("や", "並立助詞")], after: [noun] },
    choices: ["を", "が", "で"],
  },
  {
    slug: "kara-made",
    title: "から〜まで",
    meaning: "from … until / to …",
    formation: ["Time or place + から", "Time or place + まで"],
    explanation: [
      "から marks a starting point and まで an end point, in time or space: 九時から五時まで, from nine to five; 駅から家まで, from the station to home.",
      "Either can be used alone: 明日から means \"from tomorrow\".",
    ],
    match: { before: [noun], blank: [particle("から", "格助詞")] },
    require: (toks) => toks.some((t) => t.s === "まで" && t.pos === "助詞"),
    choices: ["まで", "に", "を"],
  },
  {
    slug: "masu",
    title: "〜ます",
    meaning: "polite present and future of verbs",
    formation: ["Verb stem + ます (食べます, 飲みます, します)"],
    explanation: [
      "ます makes a verb polite. The same form covers habits, the present and the future: 毎日コーヒーを飲みます (I drink coffee every day) and 明日行きます (I'll go tomorrow).",
      "The part before ます is the verb's stem. Dictionaries list the plain form instead (食べる, 飲む), so you'll learn to change between the two.",
    ],
    match: { before: [verb], blank: [masu], after: [END] },
    choices: ["ました", "ません", "ましょう"],
  },
  {
    slug: "masen",
    title: "〜ません",
    meaning: "doesn't, won't (polite negative)",
    formation: ["Verb stem + ません"],
    explanation: [
      "Swap ます for ません to make the verb negative: 飲みません, (I) don't drink / won't drink.",
      "As with ます, it covers both habits and the future: 今日は行きません, I'm not going today.",
    ],
    match: { before: [verb], blank: [aux("ます", "ませ"), aux("ん")], after: [END] },
    choices: ["ます", "ました", "ましょう"],
  },
  {
    slug: "mashita",
    title: "〜ました",
    meaning: "did (polite past)",
    formation: ["Verb stem + ました"],
    explanation: [
      "ました is the polite past of a verb: 食べました, (I) ate. It also covers completed actions that English puts in the present perfect: もう食べました, I've already eaten.",
    ],
    match: { before: [verb], blank: [aux("ます", "まし"), aux("た")], after: [END] },
    choices: ["ます", "ません", "ましょう"],
  },
  {
    slug: "masen-deshita",
    title: "〜ませんでした",
    meaning: "didn't (polite past negative)",
    formation: ["Verb stem + ませんでした"],
    explanation: [
      "Add でした to ません and the negative moves into the past: 行きませんでした, (I) didn't go.",
    ],
    match: { before: [verb], blank: [aux("ます", "ませ"), aux("ん"), aux("です", "でし"), aux("た")], after: [END] },
    choices: ["ました", "ません", "ます"],
  },
  {
    slug: "mashou",
    title: "〜ましょう",
    meaning: "let's …",
    formation: ["Verb stem + ましょう"],
    explanation: [
      "ましょう invites someone to do something with you: 行きましょう, let's go. Add か (ましょうか) to make it an offer or a suggestion: \"shall I …?\", \"shall we …?\"",
    ],
    match: { before: [verb], blank: [aux("ます", "ましょ"), aux("う")], after: [END] },
    en: /\blet'?s\b/i,
    choices: ["ました", "ません", "ます"],
  },
  {
    slug: "masen-ka",
    title: "〜ませんか",
    meaning: "won't you …? would you like to …?",
    formation: ["Verb stem + ませんか"],
    explanation: [
      "A negative question works as a polite invitation: 映画を見ませんか, wouldn't you like to see a film? It's softer than ましょう because it leaves the other person room to say no.",
    ],
    match: { before: [verb], blank: [aux("ます", "ませ"), aux("ん"), particle("か")], after: [END] },
    en: /\b(won't you|would you like|why don't|shall we|how about|do you want to|will you)\b/i,
    choices: ["ましたか", "ません", "ました"],
  },
  {
    slug: "tai",
    title: "〜たい",
    meaning: "want to …",
    formation: ["Verb stem + たい (+ です)"],
    explanation: [
      "たい after a verb stem says what you want to do: 日本へ行きたいです, I want to go to Japan. It behaves like an い-adjective, so its negative is たくない and its past is たかった.",
      "It's for your own wishes, or for asking someone else's. Saying directly what another person wants sounds presumptuous in Japanese.",
    ],
    match: { before: [verb], blank: [aux("たい", "たい")] },
    en: /\bwant/i,
    choices: ["ます", "ました", "ません"],
  },
  {
    slug: "te-kudasai",
    title: "〜てください",
    meaning: "please do …",
    formation: ["Verb て-form + ください"],
    explanation: [
      "Add ください to a verb's て-form to ask someone to do something: 見てください, please look. The て-form ends in て or で depending on the verb (飲んでください).",
      "It's polite but still a request you expect to be followed. Shop staff and teachers use it all the time.",
    ],
    match: { before: [verb], blank: [te, base("くださる")], after: [END] },
    choices: ["{te}います", "{te}もいいです", "{te}から"],
  },
  {
    slug: "te-imasu",
    title: "〜ています",
    meaning: "is …ing; has … (and is still that way)",
    formation: ["Verb て-form + います"],
    explanation: [
      "て-form plus います describes an action in progress: 雨が降っています, it's raining.",
      "With verbs of change it describes the state that results: 結婚しています means \"is married\", not \"is getting married\". Habits use it too: 毎朝走っています, (I) run every morning.",
    ],
    accept: { ています: ["てます"], でいます: ["でます"] },
    match: { before: [verb], blank: [te, base("いる"), masu], after: [END] },
    choices: ["{te}ください", "{te}もいいです", "{te}から"],
  },
  {
    slug: "te-mo-ii",
    title: "〜てもいいです",
    meaning: "may …; it's OK to …",
    formation: ["Verb て-form + も + いいです"],
    explanation: [
      "This gives permission: 写真を撮ってもいいです, you may take photos. As a question (てもいいですか) it asks for permission: may I …?",
    ],
    accept: { てもいい: ["ていい", "てもよい"] },
    match: { before: [verb], blank: [te, particle("も"), base("いい", "よい")] },
    en: /\b(may|can|could|okay|ok|all right|alright|fine)\b/i,
    choices: ["{te}はいけない", "{te}ほしい", "{te}いる"],
  },
  {
    slug: "te-wa-ikemasen",
    title: "〜てはいけません",
    meaning: "must not …",
    formation: ["Verb て-form + は + いけません"],
    explanation: [
      "This forbids something: ここで泳いではいけません, you must not swim here. It's the opposite of てもいいです.",
      "In speech ては often shortens to ちゃ, so you'll hear 食べちゃいけない.",
    ],
    accept: { てはいけません: ["ちゃいけません", "てはだめです", "ちゃだめです"] },
    match: { before: [verb], blank: [te, particle("は"), base("いける"), aux("ます", "ませ"), aux("ん")] },
    choices: ["{te}もいいです", "{te}ください", "{te}います"],
  },
  {
    slug: "nai-de-kudasai",
    title: "〜ないでください",
    meaning: "please don't …",
    formation: ["Verb ない-form + でください"],
    explanation: [
      "Put でください after a verb's negative ない-form to ask someone not to do something: 忘れないでください, please don't forget.",
    ],
    match: { before: [verb], blank: [aux("ない"), particle("で"), base("くださる")] },
    choices: ["てください", "ません", "たいです"],
  },
  {
    slug: "te-kara",
    title: "〜てから",
    meaning: "after doing …, (then) …",
    formation: ["Verb て-form + から"],
    explanation: [
      "て-form plus から puts two actions in order and stresses that the first finishes before the second starts: 宿題をしてから寝ます, (I) go to bed after doing my homework.",
    ],
    match: { before: [verb], blank: [te, particle("から", "格助詞")] },
    en: /\b(after|then|once|since)\b/i,
    choices: ["{te}も", "{te}ください", "ないで"],
  },
  {
    slug: "mae-ni",
    title: "〜前に",
    meaning: "before …",
    formation: ["Verb (dictionary form) + 前に", "Noun + の + 前に"],
    explanation: [
      "前に says that something happens before another action: 寝る前に歯を磨きます, (I) brush my teeth before going to bed.",
      "The verb before 前に is always in its dictionary form, even when the sentence is about the past.",
    ],
    match: { before: [all(verb, (t) => t.form === "基本形")], blank: [word("前"), particle("に")] },
    en: /\bbefore\b/i,
    choices: ["後で", "ながら", "から"],
  },
  {
    slug: "ato-de",
    title: "〜後で",
    meaning: "after …",
    formation: ["Verb (た-form) + 後で", "Noun + の + 後で"],
    explanation: [
      "後で says that something happens after another action: 食べた後で散歩します, (I) take a walk after eating. The verb before it is in the た-form (past), even when the whole sentence is about the future.",
    ],
    match: { before: [any(aux("た"), particle("の", "連体化"))], blank: [word("後", "あと"), particle("で")] },
    en: /\bafter\b/i,
    choices: ["前に", "ながら", "から"],
  },
  {
    slug: "nagara",
    title: "〜ながら",
    meaning: "while …ing",
    formation: ["Verb stem + ながら"],
    explanation: [
      "ながら joins two actions done by the same person at the same time: 音楽を聞きながら勉強します, (I) study while listening to music.",
      "The main action, the one you're really doing, comes last.",
    ],
    match: { before: [verb], blank: [particle("ながら", "接続助詞")] },
    choices: ["から", "まで", "たり"],
  },
  {
    slug: "tari-tari",
    title: "〜たり〜たりする",
    meaning: "do things like … and …",
    formation: ["Verb た-form + り, Verb た-form + り + する"],
    explanation: [
      "たり lists a few typical actions without saying they're the only ones, or the order they happen in: 週末は掃除したり洗濯したりします, at the weekend I do things like cleaning and laundry.",
      "The list always ends with a form of する.",
    ],
    match: { before: [verb], blank: [any(particle("たり"), particle("だり"))] },
    // 行ったり来たり (back and forth) is an idiom, not a list.
    en: /^(?!.*\b(back and forth|up and down|to and fro)\b)/i,
    require: (toks) => toks.filter((t) => t.s === "たり" || t.s === "だり").length >= 2,
    firstMatch: true,
    choices: ["て", "と", "や"],
  },
  {
    slug: "ga-suki",
    title: "〜が好き / 嫌い / 上手",
    meaning: "likes / dislikes / is good at …",
    formation: ["Noun + が + 好き / 嫌い / 上手 / 下手"],
    explanation: [
      "好き (liked), 嫌い (disliked), 上手 (skilful) and 下手 (unskilful) are な-adjectives, not verbs, so the thing liked or done well is marked with が, not を: テニスが好きです, I like tennis.",
    ],
    match: { before: [noun], blank: [particle("が", "格助詞")], after: [word("好き", "嫌い", "上手", "下手", "大好き", "大嫌い")] },
    choices: ["を", "に", "で"],
  },
  {
    slug: "hoshii",
    title: "〜がほしい",
    meaning: "want (a thing)",
    formation: ["Noun + が + ほしい (+ です)"],
    explanation: [
      "ほしい is an い-adjective meaning \"wanted\": 新しい車がほしいです, I want a new car. Use it for things; for actions use 〜たい.",
    ],
    match: { before: [particle("が")], blank: [all(pos("形容詞"), word("ほしい", "欲しい"))] },
    en: /\bwant/i,
    choices: ["たい", "あります", "します"],
  },
  {
    slug: "ni-iku",
    title: "〜に行く (to do)",
    meaning: "go / come to do …",
    formation: ["Verb stem + に + 行きます / 来ます / 帰ります"],
    explanation: [
      "A verb stem plus に before a verb of movement says why you're going: 本を買いに行きます, (I'm) going to buy a book.",
    ],
    match: { before: [all(verb, (t) => t.form === "連用形")], blank: [particle("に", "格助詞")], after: [base("行く", "来る", "帰る")] },
    choices: ["を", "で", "へ"],
  },
  {
    slug: "i-adjective-past",
    title: "〜かった (い-adjectives)",
    meaning: "was … (past of an い-adjective)",
    formation: ["い-adjective without い + かった (寒い → 寒かった)"],
    explanation: [
      "い-adjectives change their own ending for the past: drop the final い and add かった. 寒い (cold) becomes 寒かった (was cold). Add です to be polite: 寒かったです.",
      "いい (good) is the one irregular: its past is よかった.",
    ],
    match: { blank: [all(pos("形容詞", "自立"), not(base("ない")), (t) => t.form === "連用タ接続"), aux("た")] },
    choices: (answer) => {
      const f = adjectiveForms(answer);
      return [f.plain, f.negative, f.pastNegative];
    },
  },
  {
    slug: "i-adjective-negative",
    title: "〜くない (い-adjectives)",
    meaning: "is not … (negative of an い-adjective)",
    formation: ["い-adjective without い + くない (高い → 高くない)"],
    explanation: [
      "To say an い-adjective is not so, drop the final い and add くない: 高い (expensive) becomes 高くない (not expensive). Its past is くなかった.",
      "いい becomes よくない.",
    ],
    match: { blank: [all(pos("形容詞", "自立"), not(base("ない")), (t) => t.form === "連用テ接続"), aux("ない", "ない")] },
    choices: (answer) => {
      const f = adjectiveForms(answer);
      return [f.plain, f.past, f.pastNegative];
    },
  },
  {
    slug: "na-adjective",
    title: "な-adjectives before a noun",
    meaning: "a quiet room, a famous place: な joins the adjective to the noun",
    formation: ["な-adjective + な + Noun"],
    explanation: [
      "Words like 静か (quiet), 有名 (famous) and 元気 (well) are な-adjectives. Before a noun they need な: 静かな部屋, a quiet room.",
      "At the end of a sentence they take です instead: 部屋は静かです.",
    ],
    match: { before: [pos("名詞", "形容動詞語幹")], blank: [aux("だ", "な")], after: [noun] },
    choices: ["の", "い", "に"],
  },
  {
    slug: "ni-naru",
    title: "〜になる",
    meaning: "to become …",
    formation: ["Noun + に + なる", "な-adjective + に + なる"],
    explanation: [
      "なる means \"become\", and に marks what something becomes: 医者になりたい, I want to become a doctor; 静かになりました, it became quiet.",
      "い-adjectives change to く instead of taking に: 寒くなりました, it got cold.",
    ],
    match: { before: [noun], blank: [particle("に", "格助詞")], after: [base("なる")] },
    choices: ["を", "で", "が"],
  },
  {
    slug: "deshou",
    title: "〜でしょう",
    meaning: "probably …; …, right?",
    formation: ["Noun / adjective / plain verb + でしょう"],
    explanation: [
      "でしょう softens a statement into a guess: 明日は雨でしょう, it'll probably rain tomorrow. Weather forecasts use it constantly.",
      "Said with a rising tone, it asks the listener to agree: \"…, right?\"",
    ],
    accept: { でしょう: ["だろう"] },
    match: { blank: [aux("です", "でしょ"), aux("う")], after: [END] },
    en: /\b(probably|perhaps|maybe|likely|I (think|guess|suppose|bet)|will)\b/i,
    choices: ["です", "でした", "ましょう"],
  },
  {
    slug: "yori",
    title: "〜より",
    meaning: "than …",
    formation: ["A は B より + adjective"],
    explanation: [
      "より marks what something is being compared with: 電車はバスより速いです, the train is faster than the bus. Japanese adjectives don't change for comparison; より does that job.",
    ],
    match: { before: [noun], blank: [particle("より", "格助詞")] },
    en: /\bthan\b/i,
    choices: ["から", "まで", "と"],
  },
  {
    slug: "ichiban",
    title: "一番",
    meaning: "the most …; the best",
    formation: ["一番 + adjective"],
    explanation: [
      "一番 (literally \"number one\") before an adjective makes a superlative: 一番高い, the most expensive. The group being compared often comes first with の中で: 果物の中で何が一番好きですか, which fruit do you like best?",
    ],
    accept: { 一番: ["最[もっと]も"] },
    match: { blank: [word("一番")], after: [any(pos("形容詞"), pos("名詞", "形容動詞語幹"))] },
    en: /\b(most|best|\w+est)\b/i,
    choices: ["もっと", "とても", "あまり"],
  },
  {
    slug: "amari-nai",
    title: "あまり〜ない",
    meaning: "not very; not much",
    formation: ["あまり + negative"],
    explanation: [
      "あまり with a negative softens it to \"not very\" or \"not often\": あまり好きではありません, I don't like it much.",
      "It needs the negative: on its own with a positive it means \"too much\", a different use.",
    ],
    accept: { あまり: ["あんまり"] },
    match: { blank: [word("あまり", "あんまり")] },
    require: negative,
    en: /\b(not (very|much|really|that|often|so)|n't (very|much|really|that|often|so)|rarely|hardly)\b/i,
    choices: ["とても", "よく", "もっと"],
  },
  {
    slug: "mou",
    title: "もう",
    meaning: "already; (with a negative) not any more",
    formation: ["もう + Verb"],
    explanation: [
      "もう means \"already\": もう食べました, I've already eaten. With a negative it means \"no longer\": もう痛くないです, it doesn't hurt any more.",
    ],
    match: { blank: [all(pos("副詞"), word("もう"))] },
    en: /\balready\b/i,
    choices: ["まだ", "また", "よく"],
  },
  {
    slug: "mada",
    title: "まだ",
    meaning: "still; (with a negative) not yet",
    formation: ["まだ + Verb"],
    explanation: [
      "まだ means \"still\": まだ寝ています, (he's) still asleep. With a negative it means \"not yet\": まだ食べていません, I haven't eaten yet.",
    ],
    match: { blank: [all(pos("副詞"), word("まだ"))] },
    en: /\b(still|yet)\b/i,
    choices: ["もう", "また", "よく"],
  },
  {
    slug: "dake",
    title: "だけ",
    meaning: "only; just",
    formation: ["Noun + だけ"],
    explanation: [
      "だけ limits what came before it: 一つだけください, just one, please. It can replace が and を, or come before other particles: 私にだけ, only to me.",
    ],
    match: { blank: [particle("だけ", "副助詞")] },
    en: /\b(only|just)\b/i,
    choices: ["も", "まで", "から"],
  },
  {
    slug: "gurai",
    title: "くらい / ぐらい",
    meaning: "about; roughly (an amount)",
    formation: ["Amount + くらい / ぐらい"],
    explanation: [
      "くらい or ぐらい after an amount makes it approximate: 一時間ぐらいかかります, it takes about an hour. The two spellings mean the same.",
      "For an approximate point in time (about three o'clock) Japanese uses ごろ instead.",
    ],
    accept: { くらい: ["ぐらい"], ぐらい: ["くらい"] },
    match: { blank: [any(particle("くらい", "副助詞"), particle("ぐらい", "副助詞"))] },
    en: /\b(about|around|approximately|or so|roughly)\b/i,
    choices: ["だけ", "まで", "から"],
  },
  {
    slug: "toki",
    title: "〜とき",
    meaning: "when …",
    formation: ["Plain verb / adjective + とき", "Noun + の + とき"],
    explanation: [
      "とき (時) is the noun \"time\". Put a description before it and it means \"when …\": 子供の時, when I was a child; 暇な時, when I'm free.",
    ],
    match: { blank: [all(pos("名詞", "非自立"), word("時", "とき"))] },
    en: /\bwhen\b/i,
    choices: ["から", "まで", "ながら"],
  },
  {
    slug: "kara-because",
    title: "〜から (because)",
    meaning: "because …; so …",
    formation: ["Reason + から, result"],
    explanation: [
      "から after a clause gives the reason for what follows: 暑いから窓を開けました, it was hot, so I opened the window. The reason comes first, the result second.",
      "A sentence can also end with から to give the reason for something already said.",
    ],
    accept: { 9125781: ["ので"], 12037802: ["ので"], 213697: ["ので"], 10198664: ["ので"] },
    match: { blank: [particle("から", "接続助詞")] },
    en: /\b(because|so|since)\b/i,
    choices: ["が", "けど", "まで"],
  },
  {
    slug: "ga-but",
    title: "〜が (but)",
    meaning: "…, but …",
    formation: ["Clause + が, clause"],
    explanation: [
      "Between two clauses, が means \"but\": 高いですが、買います, it's expensive, but I'll buy it. It's a little more formal than けど.",
    ],
    accept: { が: ["けど", "けれど", "けれども"] },
    match: { blank: [particle("が", "接続助詞")] },
    en: /\b(but|though|although|however)\b/i,
    choices: ["から", "ので", "と"],
  },
  {
    slug: "ne",
    title: "〜ね",
    meaning: "…, isn't it? …, right?",
    formation: ["Sentence + ね"],
    explanation: [
      "ね at the end of a sentence invites the listener to agree, or shows you share their feeling: いい天気ですね, nice weather, isn't it? Leaving it out can sound blunt in conversation.",
    ],
    match: { blank: [particle("ね", "終助詞")], after: [END] },
    en: /(isn't|aren't|wasn't|weren't|doesn't|don't|didn't|won't|can't|right|huh|eh)\s*\?|isn't it|aren't you/i,
    choices: ["か", "を", "に"],
  },
  {
    slug: "te-and",
    title: "〜て (and then)",
    meaning: "…, and (then) …",
    formation: ["Verb て-form, Verb"],
    explanation: [
      "The て-form joins actions in the order they happen: 朝起きて、顔を洗います, I get up and wash my face. Only the last verb shows the tense and politeness of the whole sentence.",
    ],
    notes: ["A て-form can also give a reason: 待たせて、すみません, sorry for keeping you waiting."],
    match: { before: [verb], blank: [te], after: [(t) => t.pos === "記号" && t.d1 === "読点"] },
    require: (toks) => {
      const i = toks.findIndex((t, k) => te(t) && toks[k + 1]?.d1 === "読点");
      const prev = toks[i - 2];
      return !prev || prev.pos !== "名詞";
    },
    choices: ["た", "ます", "ない"],
  },
];
