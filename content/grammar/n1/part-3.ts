import { all, any, aux, base, not, noun, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, ta, type GrammarSource } from "../source";

const nai = aux("ない", "ない");
const ni = particle("に", "格助詞");
const wa = particle("は", "係助詞");
const dictOrNoun: Pred = any(dictionaryForm, all(noun, (t) => t.d1 === "サ変接続"));
const questionWord: Pred = (t) => /^(誰|だれ|何|なに|なん|どこ|どう|どんな|どんなに|いくら|いかに|どれ|いつ)$/.test(t.s);
/** The verb of a volitional form: 言お, しよ, 遅れよ. */
const volitional: Pred = (t) => t.pos === "動詞" && t.form === "未然ウ接続";
const u = aux("う", "う");

/** Other shapes of a 〜ない verb, polite when the answer is. */
const negatives = (plain: string[], polite: string[]) => (answer: Tok[]) =>
  answer.some((t) => t.base === "ます") ? polite : plain;

const iRow: Record<string, string> = { う: "い", く: "き", ぐ: "ぎ", す: "し", つ: "ち", ぬ: "に", ぶ: "び", む: "み", る: "り" };
/** 言おう → 言う, 言いたい, 言うまい. */
function volitionalOptions(answer: Tok[]): string[] {
  const dict = answer[0].base;
  const cut = dict.slice(0, -1);
  const stem = dict === "する" ? "し" : answer[0].s === `${cut}よ` ? cut : cut + iRow[dict.slice(-1)];
  return [dict, `${stem}たい`, `${dict}まい`];
}

export const points: GrammarSource[] = [
  {
    slug: "ni-taeru",
    title: "〜に堪える / 〜に堪えない",
    meaning: "bear, stand up to; cannot bear, not fit for",
    formation: [
      "Verb (dictionary form) + に堪えない (見る, 聞く and a few others)",
      "Noun + に堪える / に堪えない",
      "Noun + に(は)耐えられない (the everyday \"can't stand\")",
    ],
    explanation: [
      "With 見る or 聞く, に堪えない says that something is so bad that you can't bear to look or listen: 聞くに堪えない悪口, insults too awful to listen to. The fault lies in the thing itself, not in your patience.",
      "With a noun such as 使用 (use) or 批評 (criticism), the question is whether something stands up to it. 鑑賞に堪える絵 is a painting worth looking at closely, and 長期の使用に堪えない means it won't last through long use.",
      "The same verb is behind the ordinary potential 耐えられない: 暑さに耐えられない, I can't stand the heat. That form is about what a person or thing is able to endure, and is not limited to formal set phrases.",
    ],
    notes: [
      "Both 堪える and 耐える are read たえる here. 堪える is the traditional choice for 見るに堪えない, but 耐える is common too.",
      "In formal speeches, 〜に堪えない after a word for a feeling means you can't hold it back: 感謝に堪えません, I can't thank you enough.",
    ],
    match: [
      { before: [ni], blank: [base("耐える", "たえる"), nai] },
      { before: [ni, wa], blank: [base("耐える", "たえる"), nai] },
      { before: [ni], blank: [base("耐える", "たえる"), word("られ"), nai] },
      { before: [ni, wa], blank: [base("耐える", "たえる"), word("られ"), nai] },
    ],
    en: /bear|stand|put up|hold|fit|equal/i,
    choices: (answer) => ["過ぎ", "越え", "控え"].map((s) => s + answer.slice(1).map((t) => t.s).join("")),
    prefer: [1204075, 117512, 223994, 207074, 1181164, 160311, 163753, 1015755],
  },
  {
    slug: "ni-katakunai",
    title: "〜にかたくない",
    meaning: "not hard to (imagine, understand)",
    formation: ["Noun (想像, 理解) + にかたくない", "Verb (dictionary form: 察する) + にかたくない"],
    explanation: [
      "かたい here is the old word for \"difficult\", so にかたくない is \"not difficult to\". You use it when the situation is so clear that anyone can picture it or understand it: 親の悲しみは想像にかたくない, it isn't hard to imagine the parents' grief.",
      "It goes with a very small set of words: 想像 (imagining), 理解 (understanding) and 察する (guessing how someone feels). You can't use it for practical tasks. For \"this kanji isn't hard to write\", say 難しくない.",
    ],
    notes: ["Written and formal. In kanji it is 難くない, read かたくない. It does not follow むずかしい."],
    match: { before: [dictOrNoun, ni], blank: [any(word("難く"), word("かたく")), nai] },
    choices: ["足りない", "限らない", "過ぎない"],
    prefer: [12629415],
  },
  {
    slug: "ni-ataranai",
    title: "〜には当たらない",
    meaning: "there is no reason to; it isn't worth (being surprised)",
    formation: ["Verb (dictionary form) + に(は)当たらない", "する-noun + に(は)当たらない"],
    explanation: [
      "This says that a reaction would be out of proportion: things are not serious or unusual enough to call for it. 驚くには当たらない means \"it's nothing to be surprised at\".",
      "The words before it are reactions and judgements: 驚く (be surprised), 非難する (blame), 悲しむ (be sad), 褒める (praise). The speaker is giving a cool assessment, often with a reason: よくあることだから、心配するには当たらない, it happens a lot, so it's no cause for worry.",
    ],
    notes: [
      "Compare 〜には及ばない, which mostly tells someone that they needn't go to the trouble of an action. 〜には当たらない says that a reaction isn't justified.",
      "Mainly written. The kana spelling あたらない is common.",
    ],
    match: [
      { before: [dictOrNoun, ni], blank: [base("当たる", "あたる"), nai] },
      { before: [dictOrNoun, ni, wa], blank: [base("当たる", "あたる"), nai] },
    ],
    choices: ["違いない", "限らない", "過ぎない"],
    prefer: [3450228, 3450221, 205270],
  },
  {
    slug: "ni-oyobanai",
    title: "〜には及ばない",
    meaning: "there is no need to; is no match for",
    formation: ["Verb (dictionary form) + に(は)及ばない", "Noun + に(は)及ばない"],
    explanation: [
      "及ぶ means \"to reach\", and its negative has two uses. After a verb, the matter doesn't reach the point where you'd have to act: わざわざ来るには及びません, you needn't go to the trouble of coming. It is a considerate way to turn down someone's effort. お礼には及びません (no need for thanks) works the same way.",
      "After a noun you are comparing with, it means \"doesn't come up to the level of\": 料理では母に及ばない, I'm no match for my mother at cooking.",
    ],
    notes: [
      "For \"no need to\", the everyday phrase is 〜なくてもいい or 〜必要はない. 〜には及ばない is more formal, and is often used with わざわざ.",
      "Don't confuse it with the set phrase 言うに及ばず, \"not to mention\".",
    ],
    match: [
      { before: [ni], blank: [base("及ぶ", "およぶ"), nai] },
      { before: [ni, wa], blank: [base("及ぶ", "およぶ"), nai] },
      { before: [ni], blank: [base("及ぶ", "およぶ"), word("ませ"), word("ん")] },
      { before: [ni, wa], blank: [base("及ぶ", "およぶ"), word("ませ"), word("ん")] },
    ],
    choices: negatives(["違いない", "限らない", "過ぎない"], ["違いありません", "限りません", "過ぎません"]),
    prefer: [9494835, 143579, 226529, 151115, 171381, 9464113, 177345, 234528],
    skip: [94427],
  },
  {
    slug: "ni-koshita-koto-wa-nai",
    title: "〜に越したことはない",
    meaning: "nothing is better than; it's best to",
    formation: [
      "Verb (dictionary form or ない-form) + に越したことはない",
      "い-adjective + に越したことはない",
      "Noun / な-adjective (+ である) + に越したことはない",
    ],
    explanation: [
      "Literally \"there is nothing that goes beyond this\". It states what is best in general, usually something nobody would argue with: 荷物は軽いに越したことはない, the lighter your luggage, the better.",
      "It leaves room for reality. You're naming the ideal, and a \"but\" often follows: 安いに越したことはないが、質も大切だ, cheap is best, of course, but quality matters too.",
    ],
    notes: [
      "〜ほうがいい can be direct advice about what to do now. 〜に越したことはない is a general truth, so as advice it sounds softer.",
      "用心するに越したことはない, \"you can't be too careful\", is a very common example.",
    ],
    match: { before: [word("に")], blank: [base("越す", "こす"), ta], after: [word("こと")] },
    choices: ["限った", "過ぎた", "代わった"],
    prefer: [11571061, 10913730, 11169562, 74626, 9000988, 3251032, 9694340, 234587],
  },
  {
    slug: "made-da",
    title: "〜までだ / 〜までのことだ",
    meaning: "I'll just have to; I only did",
    formation: ["Verb (dictionary form) + までだ / までのことだ", "Verb (た-form) + までだ / までのことだ"],
    explanation: [
      "After a た-form, it plays down what you did: that's all it was, with no deeper motive. 聞かれたから答えたまでだ means \"I only answered because I was asked\". It often sounds modest, or a little defensive.",
      "After a dictionary form it shows resolve: if things go wrong, there is one simple course left and you're ready to take it. 電車がないなら歩くまでだ, if there are no trains, then I'll just walk. A condition with なら, たら or ば usually comes first.",
    ],
    notes: [
      "After a time or a place, まで is simply \"until\" or \"as far as\": 会議は五時までだ, the meeting is until five. The verb before までだ is your clue.",
      "〜までのことだ means the same, with a little more emphasis.",
    ],
    match: [
      { before: [verb, ta], blank: [particle("まで")], after: [any(word("だ"), word("です"), word("よ"), word("の"))] },
      { before: [all(verb, (t) => t.form === "基本形")], blank: [particle("まで")], after: [any(word("だ"), word("です"))] },
    ],
    choices: ["はず", "ほど", "まま"],
    prefer: [12700646, 10711450, 3596357, 159573, 11411810, 233817, 159579, 11156612],
  },
  {
    slug: "sore-made-da",
    title: "〜ばそれまでだ",
    meaning: "if …, that's the end of it; that's all there is to it",
    formation: ["Verb (ば-form) + それまでだ", "Verb (たら-form) + それまでだ", "… ても、… ば / たら + それまでだ"],
    explanation: [
      "それまで is \"up to that point\", so the pattern says that if one thing happens, nothing remains after it. いくら貯金しても、死んでしまえばそれまでだ: however much you save, once you die that's the end of it.",
      "The first half often has 〜ても, describing effort that would come to nothing. The verb frequently takes 〜てしまう, which adds to the feeling that it can't be undone.",
      "With 言う it means that a remark settles the matter: 運が悪かったと言えばそれまでだ, you could say it was just bad luck and leave it at that. A \"but\" often follows, because the speaker has more to say.",
    ],
    notes: ["Compare 〜までだ after a plain verb (歩くまでだ), which is about what you're ready to do. 〜ばそれまでだ is about something being over."],
    match: { before: [any(word("ば"), word("たら"), word("だら"))], blank: [word("それ"), particle("まで")], after: [any(word("だ"), word("です"), word("の"))] },
    choices: ["それから", "それほど", "それなり"],
    prefer: [74024],
  },
  {
    slug: "sura",
    title: "〜すら",
    meaning: "even (an extreme case)",
    formation: ["Noun (+ particle) + すら", "Noun + ですら (as the subject)", "Verb (dictionary form) + ことすら"],
    explanation: [
      "すら picks out an extreme case and lets you conclude the rest: 忙しくて、昼ご飯を食べる時間すらない, I'm so busy I don't even have time for lunch. If even that isn't possible, nothing bigger is.",
      "It usually comes with a negative and often sounds dismayed. It replaces が and を, but follows other particles: 親にすら言えない, I can't even tell my parents. For \"even X does it\", with X as the subject, ですら is common: 先生ですら間違える, even teachers make mistakes.",
    ],
    notes: [
      "さえ means almost the same and is the everyday choice. すら is stiffer and more literary.",
      "Only さえ works in \"as long as\" sentences: お金さえあれば can't become お金すらあれば.",
    ],
    match: { blank: [particle("すら")] },
    en: /\beven\b|so much as/i,
    choices: ["しか", "ほど", "ばかり"],
    prefer: [8663842, 10054849, 10123559, 217920, 208656, 3357704, 108749, 126589],
  },
  {
    slug: "dani",
    title: "〜だに",
    meaning: "not even; merely (thinking about it)",
    formation: ["Noun (想像, 予想, 微動) + だにしない", "Verb (dictionary form: 考える, 聞く) + だに + adjective of feeling"],
    explanation: [
      "だに is an old word for \"even\" that survives in a handful of phrases. With a noun and しない it means \"not even\": 想像だにしなかった, I never even imagined it; 微動だにしない, it doesn't move an inch.",
      "With 考える or 聞く it means that the mere act is enough to cause a feeling, nearly always an unpleasant one: 聞くだに恐ろしい話, a story that is frightening just to hear.",
    ],
    notes: [
      "Literary, though 想像だに, 予想だに and 微動だに still turn up in modern writing and speech. Learn them as set phrases, because you can't swap in any noun you like.",
      "In ordinary speech, say 想像もしなかった, or 考えるだけで恐ろしい.",
    ],
    match: [
      { before: [word("想像", "予想", "微動", "夢", "一顧", "一瞥")], blank: [word("だ"), word("に")] },
      { before: [verb], blank: [word("だに")] },
    ],
    choices: ["しか", "ばかり", "なり"],
    prefer: [10541586, 11299771, 10540142, 10540325, 2598445, 10540404, 147099],
  },
  {
    slug: "tari-tomo",
    title: "〜たりとも",
    meaning: "not even (one)",
    formation: ["一 + Counter + たりとも + negative"],
    explanation: [
      "たりとも follows the smallest possible amount, 一日 (one day), 一円 (one yen), 一秒 (one second), and denies even that: 一秒たりとも無駄にできない, we can't waste even a second.",
      "The sentence must end in a negative, or in a prohibition such as するな. The tone is strict and determined, so it suits rules, vows and speeches.",
    ],
    notes: [
      "一日も休まない is the neutral version. 一日たりとも休まない stresses that no exception is allowed.",
      "It only goes with \"one\". A set exception is 何人たりとも (read なんぴと or なんびと), \"no one whatsoever\", which you'll see in legal language.",
    ],
    match: { before: [pos("名詞", "接尾")], blank: [word("たり"), word("と"), word("も")] },
    choices: ["ごとに", "あたり", "につき"],
    prefer: [2214225, 3462814, 235816, 190255, 235723, 162028, 109900, 190281],
    // 何人 and 一粒 come out with the wrong reading.
    skip: [187379, 369279],
  },
  {
    slug: "tada-nomi",
    title: "ただ〜のみ",
    meaning: "only, nothing but",
    formation: [
      "ただ + Noun + のみ",
      "ただ + Verb (dictionary form) + のみ (だ)",
      "ただ can be left out: Noun + のみ",
    ],
    explanation: [
      "のみ is the formal, written counterpart of だけ, and ただ (just) in front adds weight: this one thing and nothing else. ただ前進あるのみ, there is nothing to do but go forward.",
      "After a verb, のみだ often means that every other step has been taken: あとはただ祈るのみだ, all that's left is to pray. After a noun it can mark who or what alone qualifies, as in 勝者のみ, winners only. That use is common in rules and notices even without ただ.",
    ],
    notes: [
      "In conversation use だけ. Outside notices and set phrases, のみ sounds like a speech or an essay.",
      "〜のみならず, \"not only\", is a separate pattern built on the same word.",
    ],
    match: { blank: [particle("のみ")], after: [not(word("なら"))] },
    en: /\b(only|but|just|alone)\b/i,
    choices: ["さえ", "すら", "ほど"],
    prefer: [203623, 416188, 4894, 167549, 122977, 79405, 10050022, 81529],
  },
  {
    slug: "atte-no",
    title: "〜あっての",
    meaning: "existing only because of; thanks to",
    formation: ["Noun A + (が)あっての + Noun B", "Noun A + (が)あってこその + Noun B"],
    explanation: [
      "A あっての B says that B can exist only because A does. お客様あっての店 means that a shop is nothing without its customers. The part before あって is the thing you depend on, and speakers often use it to show gratitude or respect.",
      "Adding こそ makes the dependence stronger: 健康あってこその仕事, work is only possible if you have your health.",
      "〜があってのことだ is a close relative. It says that something was done for a reason: 考えがあってのことだ, there was a thought behind it.",
    ],
    notes: ["The proverb 命あっての物種 means that life comes first: while you're alive, everything else is possible."],
    match: [
      { blank: [word("あっ"), word("て")], after: [word("の"), any(noun, word("こと"))] },
      { blank: [word("あっ"), word("て")], after: [word("こそ"), word("の")] },
    ],
    choices: ["なくて", "よって", "とって"],
    prefer: [80759, 11569707, 10677081, 198801, 150872],
  },
  {
    slug: "ka-ina-ka",
    title: "〜か否か",
    meaning: "whether or not",
    formation: [
      "Verb / い-adjective (plain form) + か否か",
      "Noun / な-adjective + (である)か否か",
    ],
    explanation: [
      "か否か (read かいなか) is the formal version of かどうか. It turns a yes-or-no question into part of a larger sentence: 参加するか否かを決める, to decide whether or not to take part.",
      "The whole phrase then behaves like a noun, so it can take は, が, を or で, or stand before だ. You'll meet it in reports, news and contracts, where the decision matters.",
    ],
    notes: [
      "In conversation use かどうか. The two are interchangeable in meaning, so the difference is only register.",
      "〜(よ)うと〜まいと also translates as \"whether or not\", but it says that the answer makes no difference. 〜か否か leaves the question open.",
    ],
    match: { blank: [word("か"), word("否", "いな"), word("か")] },
    choices: ["ばかりか", "どころか", "かのよう"],
    prefer: [119892, 82329, 164682, 137523, 120862, 186384, 95414, 224645],
  },
  {
    slug: "nari-nari",
    title: "〜なり〜なり",
    meaning: "either … or … (or something of the kind)",
    formation: [
      "Verb (dictionary form) + なり + Verb (dictionary form) + なり",
      "Noun (+ particle) + なり + Noun (+ particle) + なり",
    ],
    explanation: [
      "This offers two examples of what could be done and leaves the choice open, including other things like them: 電話するなりメールするなり、連絡してください, phone or email or whatever, but do get in touch.",
      "What follows is usually advice, a request or an intention. It isn't used to report something that has already been done. When you say it to someone else it can sound impatient (\"do one thing or another\"), so avoid it with superiors.",
    ],
    notes: [
      "〜とか〜とか simply lists examples. 〜なり〜なり presents them as options to pick from.",
      "A single なり after a verb is a different pattern, \"the moment …\".",
      "大なり小なり, \"to a greater or lesser degree\", is a set phrase.",
    ],
    // The second なり stays in view as a clue.
    match: { blank: [word("なり")], after: [not(pos("記号")), word("なり")] },
    choices: ["ながら", "ほど", "まで"],
    prefer: [10535253, 10535720, 10535265, 230035, 136793],
    skip: [147653],
  },
  {
    slug: "de-are",
    title: "〜であれ",
    meaning: "whoever, whatever it may be; whether … or …",
    formation: [
      "Question word (+ Noun) + であれ",
      "Noun A + であれ + Noun B + であれ",
    ],
    explanation: [
      "After a question word, であれ means that the answer changes nothing: 理由が何であれ, whatever the reason may be. The main clause then holds in every case. You can also put どんな before a noun: どんな仕事であれ, whatever job it is.",
      "Repeated, it sets out two cases and covers both: 雨であれ雪であれ、試合は行われる, be it rain or snow, the match will go ahead.",
    ],
    notes: [
      "It is formal. In conversation the same idea is でも (何でも, 誰でも) or だろうと. であろうと sits in between.",
      "At the end of a sentence であれ is a command, \"be …!\": 正直であれ, be honest. であれば is a different form again, meaning \"if it is\".",
    ],
    match: { blank: [word("で"), all(base("ある"), word("あれ"), (t) => t.form.startsWith("命令"))], after: [not(word("。", "！", "と", "ば"))] },
    require: (toks) => toks.some(questionWord),
    firstMatch: true,
    choices: ["なのに", "だから", "であり"],
    prefer: [3460744, 201854, 203469, 74742, 179273, 187588, 233178, 198948],
  },
  {
    slug: "to-ii-to-ii",
    title: "〜といい〜といい",
    meaning: "both … and …; whether you look at … or …",
    formation: ["Noun A + といい + Noun B + といい + evaluation"],
    explanation: [
      "This names two features of one thing and uses them to judge the whole: 味といい香りといい、最高のコーヒーだ, in both taste and aroma, this is superb coffee. The suggestion is that you could go on and every other feature would point the same way.",
      "What follows is the speaker's evaluation, good or bad. It isn't followed by a request or a plan.",
    ],
    notes: [
      "Compare 〜といわず〜といわず, which means \"everywhere, all over\" rather than judging features: 手といわず足といわず, hands, feet and everything else.",
      "It has nothing to do with といい meaning \"I hope\" or \"it would be good if\".",
    ],
    match: { before: [noun], blank: [word("と"), base("いう", "言う")], after: [noun, word("と"), base("いう", "言う")] },
    choices: ["として", "にして", "とあって"],
  },
  {
    slug: "you-to-mai-to",
    title: "〜(よ)うと〜まいと",
    meaning: "whether or not one does",
    formation: [
      "Verb (volitional) + と + same Verb + まいと",
      "Verb (volitional) + が + same Verb + まいが",
      "まい: Godan dictionary form (行くまい); Ichidan stem or dictionary form (食べまい / 食べるまい); する → しまい / するまい",
    ],
    explanation: [
      "The volitional and its negative partner まい set out both possibilities, and the rest of the sentence says that neither matters: 雨が降ろうと降るまいと、出かける, I'm going out whether it rains or not.",
      "The same verb must appear twice, and the two halves match: と with と, or が with が. There is no real difference in meaning between the と and が versions. The main clause often says 関係ない (it's got nothing to do with it) or かまわない (I don't mind), or states a firm decision.",
    ],
    notes: [
      "〜ても〜なくても says the same in everyday speech: 降っても降らなくても.",
      "With nouns and adjectives, use 〜であろうとなかろうと: 好きであろうとなかろうと, like it or not.",
      "まいと alone after a verb, followed by する or another action, means \"trying not to\": 泣くまいとした, she tried not to cry.",
    ],
    match: { before: [verb], blank: [aux("まい"), word("と", "が")] },
    require: (toks) => toks.some((t, i) => t.s === "う" && ["と", "が"].includes(toks[i + 1]?.s) && toks.slice(i + 2, i + 7).some((x) => x.s === "まい")),
    choices: (answer) => ["たい", "べき", "そう"].map((s) => s + answer[1].s),
    prefer: [173763, 124818, 8697762, 120330, 234075, 85896, 145736, 234060],
    // The furigana of 来よう, 降ろう and 入ろう comes out wrong.
    skip: [9817434, 119385, 119383, 119381, 189689, 189691, 183262],
  },
  {
    slug: "you-ga",
    title: "〜(よ)うが / 〜(よ)うと",
    meaning: "no matter what, who, how …",
    formation: [
      "Question word + … Verb (volitional) + が / と",
      "Question word + … い-adjective (〜い → 〜かろう) + が / と",
      "Question word + … Noun / な-adjective + だろう / であろう + が / と",
    ],
    explanation: [
      "A question word plus the volitional means that it makes no difference how the blank is filled: 誰が反対しようが、私はやる, I'll do it no matter who objects. たとえ, どんなに or いくら often stand at the front.",
      "The main clause is something that won't change, such as a decision, a fact or a lack of interest (関係ない, 気にしない). が and と are interchangeable here, though が can sound a little blunter.",
    ],
    notes: [
      "〜ても is the neutral way to say this: 何を言っても. The volitional version is more emphatic and defiant.",
      "Don't read this と as a quotation. In 行こうと思う, the volitional shows an intention; here it follows a question word and leads to \"it makes no difference\".",
    ],
    match: { blank: [volitional, u], after: [any(word("が"), word("と")), not(any(base("思う", "する", "言う", "いう"), word("まい")))] },
    require: (toks) => {
      const i = toks.findIndex((t) => t.s === "う" && t.base === "う");
      return toks.slice(0, i).some(questionWord);
    },
    en: /matter|whatever|whoever|wherever|however|care/i,
    choices: volitionalOptions,
    prefer: [234125, 10096084, 9241056, 9912679, 95718, 120588, 1853528, 199526],
  },
];
