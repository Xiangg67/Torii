import { all, any, aux, base, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { stem, ta, te, textOf, type GrammarSource } from "../source";

/** The ending of a negative or existence form, so wrong options can agree with the answer. */
const ending = (answer: Tok[]): "plain" | "past" | "polite" => {
  const last = answer[answer.length - 1].s;
  return last === "た" ? "past" : last === "ん" || last === "ます" ? "polite" : "plain";
};
const byEnding = (forms: Record<"plain" | "past" | "polite", string[]>) => (answer: Tok[]) => forms[ending(answer)];

/** ない, なかった, ありません and so on, as the last words of a blank. */
const nai = word("ない");
const nakatta: Pred[] = [word("なかっ"), ta];
const masen: Pred[] = [word("ませ"), word("ん")];

/** Verbs that 抜く turns into "… to the very end". IPADIC keeps these as one word. */
const throughVerbs = base("守り抜く", "考え抜く", "生き抜く", "粘り抜く", "勝ち抜く", "やり抜く", "耐え抜く", "頑張り抜く");
const nukuSplit: Pred = (t) => t.pos === "動詞" && t.d1 === "非自立" && t.base === "抜く";

export const points: GrammarSource[] = [
  {
    slug: "beku",
    title: "〜べく",
    meaning: "in order to; so as to (formal)",
    formation: ["Verb dictionary form + べく", "する → するべく or すべく"],
    explanation: [
      "べく gives the purpose of an action, like ために, but in a formal, written style: 真実を知るべく、現地へ向かった, (he) set off for the place itself in order to learn the truth. It suggests a deliberate, determined effort.",
      "The main clause says what someone actually did or is doing for that purpose. It isn't normally a request, an order or a suggestion, so 合格するべく勉強してください sounds wrong; use ために there.",
    ],
    notes: [
      "It comes from the same old word as べき, but べき means \"should\" and べく means \"in order to\".",
      "なるべく (\"as … as possible\") is a separate, everyday word.",
    ],
    match: [
      { before: [(t) => (t.pos === "動詞" || t.pos === "助動詞") && t.form === "基本形"], blank: [aux("べし", "べく")], after: [not(word("も", "し", "に"))] },
      { blank: [all(verb, word("す")), aux("べし", "べく")], after: [not(word("も", "し", "に"))] },
      // 医者になるべく: IPADIC reads なるべく as the adverb "as … as possible", so only this sentence is let in.
      { before: [word("医者"), particle("に", "格助詞")], blank: [word("なるべく")] },
    ],
    en: /\b(to|so that)\b/i,
    choices: (answer) => {
      const verbPart = textOf(answer).startsWith("なる") ? "なる" : answer.length > 1 ? "する" : "";
      return ["どころか", "ものの", "につれて"].map((s) => verbPart + s);
    },
    prefer: [6768260, 11037053, 6768247, 6766380, 96580, 6766368],
    readings: { 11037053: { 一: "いっ", 歩: "ぽ" } },
    skip: [147415, 6766340, 391769, 223937],
  },
  {
    slug: "koto-to-omou",
    title: "〜ことと思う",
    meaning: "I trust that; I'm sure that; I expect that",
    formation: ["Verb / い-adjective plain form + ことと思う", "な-adjective + な + ことと思う", "Noun + の + ことと思う"],
    explanation: [
      "ことと思います is a considerate way to say what you suppose is true of someone else, usually the reader: お忙しいことと思います, I'm sure you are busy. You can't check it, but you're showing that you have them in mind.",
      "It belongs in letters, emails and speeches. Plain と思います states your own opinion; adding こと makes it a polite assumption about the other person's situation. In very formal writing 思います becomes 存じます: お元気のことと存じます.",
    ],
    notes: [
      "It often appears with さぞ or きっと: さぞお疲れのことと思います, you must be very tired.",
      "Don't confuse it with 当然のことと思う, \"to think of something as a matter of course\", where こと is simply the noun \"thing\".",
    ],
    match: { blank: [all(pos("名詞", "非自立"), word("こと", "事")), particle("と", "格助詞")], after: [base("思う", "存じる")] },
    en: /\b(hope|sure|trust|expect|appreciate|must)\b/i,
    choices: ["ことに", "ことが", "ものに", "ことで"],
    prefer: [175034, 137271, 77861, 227186, 10680381, 3583229, 193947],
    skip: [174668, 1126253, 154440, 165138, 185722, 120147, 172016, 202001, 160737],
  },
  {
    slug: "mono-ga-aru",
    title: "〜ものがある",
    meaning: "there's something … about it; it is (strikingly) …",
    formation: ["Verb dictionary form / ない-form + ものがある", "い-adjective + ものがある", "な-adjective + な + ものがある"],
    explanation: [
      "ものがある says that something has a quality that strikes you, one you feel more than you can explain: 彼の歌には人を動かすものがある, there's something in his singing that moves people.",
      "The thing being judged is marked with には or は, and the word before もの describes the impression: impressive, hard to accept, sad, intense. It's a comment on how something affects the speaker, so neutral facts like size or colour don't fit.",
    ],
    notes: ["The same words can simply mean that a physical thing exists: 見せたいものがある, I have something to show you. Here もの is an impression, not an object."],
    match: [
      { blank: [all(pos("名詞", "非自立"), word("もの")), particle("が", "格助詞"), all(verb, word("ある"))] },
      { blank: [all(pos("名詞", "非自立"), word("もの")), particle("が", "格助詞"), all(verb, word("あり")), aux("ます", "ます")] },
      { blank: [all(pos("名詞", "非自立"), word("もの")), particle("が", "格助詞"), all(verb, word("あっ")), ta] },
    ],
    // Almost every other ものがある in the corpus is about a real object.
    en: /\b(impressive|there is something (about|in)|something about)\b/i,
    choices: byEnding({
      plain: ["おそれがある", "ものではない", "はずがない"],
      polite: ["おそれがあります", "ものではありません", "はずがありません"],
      past: ["おそれがあった", "ものではなかった", "はずがなかった"],
    }),
    prefer: [117874, 213255, 233621, 164087, 117474],
    // 磁力のようなものがある: "something like magnetism" exists, not this pattern.
    skip: [94976],
  },
  {
    slug: "koto-ka",
    title: "〜ことか",
    meaning: "how …!; you can't imagine how …",
    formation: ["Question word … verb / い-adjective plain form + ことか", "Question word … な-adjective + な + ことか"],
    explanation: [
      "ことか is an exclamation about how strong something is. A word like なんと, どんなに, どれほど or どれだけ comes earlier in the sentence: どんなに心配したことか, you can't imagine how worried I was!",
      "It has the shape of a question, but nobody is being asked anything. The speaker means that the degree is too great to put into words. It's a little literary; in casual speech people would say すごく心配したよ.",
    ],
    notes: [
      "Without a word of degree, ことか is just a real question or a realisation: そういうことか, so that's what it is.",
      "なんと…ことだろう is a close relative with the same feeling.",
    ],
    match: { blank: [all(pos("名詞", "非自立"), word("こと")), all(pos("助詞"), word("か"))] },
    require: (toks) => /なんと|何と|なんて|どんなに|どれ(だけ|ほど)|いかに|何度/.test(textOf(toks)),
    en: /\b(how|what)\b/i,
    choices: ["わけか", "ばかりか", "ことに"],
    prefer: [2150297, 187743, 206966, 3459233, 222737, 150698, 198830, 4900184],
    skip: [76891, 191563],
  },
  {
    slug: "te-naranai",
    title: "〜てならない",
    meaning: "can't help feeling; be terribly …",
    formation: ["Verb て-form + ならない", "い-adjective (〜い → 〜くて) + ならない", "な-adjective + で + ならない"],
    explanation: [
      "てならない describes a feeling that rises up by itself and won't go away: 試験の結果が気になってならない, I can't stop worrying about the exam results. It only works with feelings, sensations and verbs for things that happen by themselves, such as 思える, 気がする and 泣ける.",
      "The feeling is normally the speaker's own. For someone else, a statement needs something like ようだ or らしい, although a story can use it freely.",
    ],
    notes: [
      "てたまらない is close in meaning, but it's more conversational and fits physical wants (飲みたくてたまらない). てならない is stiffer, and it's the one to use with 思える.",
      "Don't mix it up with てはならない, \"must not\".",
    ],
    accept: {
      てならない: ["て仕方[しかた]がない", "て仕方[しかた]ない", "てしょうがない"],
      でならない: ["で仕方[しかた]がない", "で仕方[しかた]ない", "でしょうがない"],
      てならなかった: ["て仕方[しかた]がなかった", "て仕方[しかた]なかった", "てしょうがなかった"],
    },
    match: [
      { before: [not(word("なく"))], blank: [any(te, aux("だ", "で")), word("なら"), nai] },
      { before: [not(word("なく"))], blank: [any(te, aux("だ", "で")), word("なら"), ...nakatta] },
    ],
    en: /\b(help|ached|sole concern|irresistible)\b/i,
    choices: (answer) =>
      ending(answer) === "past" ? ["{te}はならなかった", "{te}もかまわなかった", "{te}ほしくなかった"] : ["{te}はならない", "{te}もかまわない", "{te}ほしくない"],
    prefer: [164507, 92268, 1443534, 3459057, 83610, 75377],
    skip: [200307, 143159, 231396, 76251, 12167769],
  },
  {
    slug: "te-irarenai",
    title: "〜ていられない / 〜てはいられない",
    meaning: "can't stay …ing; can't afford to go on …ing",
    formation: ["Verb て-form + いられない", "Verb て-form + は + いられない"],
    explanation: [
      "This is ている in its \"can't\" form: you can't remain in that state. Sometimes it's a physical limit, as in 眠くて起きていられない, I'm so sleepy I can't stay awake.",
      "More often the situation won't allow it. もう待っていられない means \"I can't wait any longer\": there's no time, or you've run out of patience. With は (てはいられない) the point is stronger: this is no time to be doing that.",
    ],
    notes: [
      "In conversation the い usually drops: 待ってられない.",
      "ないではいられない is a different pattern with nearly the opposite sense: \"can't help doing\".",
    ],
    match: [[word("て")], [word("て"), word("は")]].flatMap((before) => [
      { before, blank: [word("い"), word("られ"), nai] },
      { before, blank: [word("い"), word("られ"), ...nakatta] },
      { before, blank: [word("い"), word("られ"), ...masen] },
    ]),
    choices: byEnding({
      plain: ["くれない", "もらえない", "おかない"],
      past: ["くれなかった", "もらえなかった", "おかなかった"],
      polite: ["くれません", "もらえません", "おきません"],
    }),
    prefer: [159044, 6849949, 182602, 8993573, 221220, 1709769, 138198, 1112919],
    // じっとしてくれない would fit here too.
    skip: [168395],
  },
  {
    slug: "kkonai",
    title: "〜っこない",
    meaning: "no way (it could happen); there's no chance of",
    formation: ["Verb ます-stem + っこない"],
    explanation: [
      "っこない is a flat, casual denial that something could happen: そんなこと、覚えられっこない, there's no way I can remember that. It very often follows a verb of ability or understanding (できる, 勝てる, 分かる).",
      "It means the same as はずがない or わけがない, but it's more emotional and strictly for talking with people you're close to. It's the speaker's gut judgement, not a conclusion reached from evidence.",
    ],
    notes: ["Avoid it in writing or with people you should be polite to. わけがありません is the safe choice there."],
    match: [
      { before: [verb], blank: [all(verb, word("っ")), word("こ"), nai] },
      { blank: [word("で"), word("きっ"), word("こ"), nai] },
    ],
    choices: (answer) => (answer[0].s === "で" ? ["できやすい", "できかねない", "できすぎる"] : ["やすい", "かねない", "すぎる"]),
    prefer: [147064, 12030387, 11047927, 75800, 95790, 167939, 869806, 11491061],
  },
  {
    slug: "sou-ni-nai",
    title: "〜そうにない",
    meaning: "be unlikely to; it doesn't look as if",
    formation: ["Verb ます-stem + そうにない", "Also: 〜そうもない, 〜そうにもない"],
    explanation: [
      "This is the negative of the \"looks like\" そう when it follows a verb. 間に合いそうだ is \"it looks as if we'll be in time\"; 間に合いそうにない is \"it doesn't look as if we'll be in time\".",
      "The speaker judges from how things stand now. With a potential verb it makes a softer way to say you can't do something: 今日は行けそうにありません, I don't think I'll be able to go today.",
    ],
    notes: [
      "Adjectives form their negative differently: 高そうではない, or 高くなさそうだ.",
      "Compare っこない, which is a blunt \"no way\". そうにない leaves some room for doubt and is fine in polite speech.",
    ],
    accept: { そうにない: ["そうもない"], そうにありません: ["そうもありません"], そうになかった: ["そうもなかった"] },
    match: [
      { before: [any(verb, aux("れる"), aux("られる"))], blank: [all(pos("名詞", "接尾"), word("そう")), word("に"), nai] },
      { before: [verb], blank: [all(pos("名詞", "接尾"), word("そう")), word("に"), ...nakatta] },
      { before: [verb], blank: [all(pos("名詞", "接尾"), word("そう")), word("に"), word("あり"), ...masen] },
    ],
    choices: byEnding({
      plain: ["そうだ", "かねない", "そうになる"],
      past: ["そうだった", "かねなかった", "そうになった"],
      polite: ["そうです", "かねません", "そうになります"],
    }),
    prefer: [3808439, 11166521, 11875916, 1889593, 1528147, 1101809, 104330, 210398],
    skip: [171242, 171463, 10746469, 3496750],
  },
  {
    slug: "nuku",
    title: "〜抜く",
    meaning: "do to the very end; do thoroughly",
    formation: ["Verb ます-stem + 抜く"],
    explanation: [
      "抜く on its own means to pull something out. After a verb stem it means carrying the action right through to the end, usually against difficulty: マラソンを走り抜いた, (she) ran the whole marathon without giving up.",
      "With verbs of thinking or worrying it means doing it thoroughly, for a long time: 悩み抜いて決めた, I decided after agonising over it.",
    ],
    notes: [
      "切る (読み切る) also means finishing completely, but it looks at the result. 抜く stresses the effort and endurance along the way.",
      "Some compounds have their own meaning, such as 見抜く (see through) and 追い抜く (overtake). 切り抜ける (get through a crisis) uses 抜ける, a different verb.",
    ],
    match: [
      { blank: [all(throughVerbs, word("守り抜い", "考え抜い", "生き抜い", "粘り抜い", "勝ち抜い", "やり抜い", "耐え抜い", "頑張り抜い")), any(ta, te)] },
      { blank: [all(throughVerbs, (t) => t.form === "基本形")] },
      { blank: [stem, all(nukuSplit, word("抜い")), any(ta, te)] },
      { blank: [stem, all(nukuSplit, word("抜く"))] },
      { blank: [stem, all(nukuSplit, word("抜こ")), aux("う")] },
    ],
    // 守り抜いた → 守りかけた, 守りそこねた, 守りすぎた
    choices: (answer) => {
      const [before, after] = textOf(answer).split("抜");
      const tail = after === "く" ? "る" : after === "こう" ? "よう" : after.slice(1);
      return ["かけ", "そこね", "すぎ"].map((s) => before + s + tail);
    },
    prefer: [99387, 170547, 161488, 186159, 2929326, 74375, 207356],
    // Nothing in 170545 or 147199 points to the verb in the blank; 掘り抜く (169403) means "bore through".
    skip: [170545, 147199, 169403],
  },
  {
    slug: "kiri",
    title: "〜きり",
    meaning: "since … (and that was the last); only … and nothing after",
    formation: ["Verb た-form + きり (spoken: っきり)", "Verb ます-stem + きり (かかりきり, 任せきり)"],
    explanation: [
      "たきり says that something happened once and the thing you'd expect next never followed: 息子は朝出かけたきり、連絡がない, my son went out this morning and I haven't heard from him since. The second half is normally negative: no news, no return, no further contact.",
      "It can also mean that a state began and simply never changed. 寝たきり is the everyday word for \"bedridden\": the person lay down and has stayed that way.",
      "After the ます-stem of a few verbs, きり means doing that and nothing else the whole time: 看病にかかりきりだ, (she) spends all her time nursing someone; 任せきり, leaving something entirely to another person.",
    ],
    notes: [
      "たまま also describes an unchanged state, but たきり adds that what should have come next didn't.",
      "After a number or a noun, きり means \"only\": 二人きり, just the two of us; 一度きり, only once.",
    ],
    match: [{ before: [verb, ta], blank: [word("きり")] }, { before: [all(stem, base("かかる", "任せる"))], blank: [word("きり")] }],
    choices: ["とたん", "とおり", "はず"],
    prefer: [113238, 115118, 84853, 100584, 93511, 90179, 104952, 89845],
    readings: { 100584: { 床: "とこ" } },
  },
  {
    slug: "gimi",
    title: "〜気味",
    meaning: "a touch of; slightly; on the … side",
    formation: ["Noun + 気味", "Verb ます-stem + 気味"],
    explanation: [
      "気味 (read ぎみ here) says there's a slight sign of something: 疲れ気味です, I'm a bit tired. It's usually something you'd rather not have, such as a cold, tiredness, nerves or lateness.",
      "The whole expression behaves like a noun: 風邪気味で, 風邪気味の人, 風邪気味だ. It describes how things are at the moment, or lately.",
    ],
    notes: [
      "がち means something happens often: 病気がち, often ill. 気味 is about a mild degree: 風邪気味, a slight cold right now.",
      "気味 read きみ is a separate noun, as in 気味が悪い, creepy.",
    ],
    match: { before: [any(noun, stem)], blank: [all(pos("名詞", "接尾"), word("気味", "ぎみ"))] },
    en: /\b(slight|touch|bit|little|somewhat|side|flu)\b/i,
    choices: (_, sentence) => {
      const i = sentence.findIndex((t) => t.s === "気味" || t.s === "ぎみ");
      const afterVerb = sentence[i - 1]?.pos === "動詞" || sentence[i - 1]?.s === "下がり";
      return afterVerb ? ["次第", "放題", "たて"] : ["だらけ", "まみれ", "ずくめ"];
    },
    prefer: [161205, 9540533, 195485, 171504, 81467, 104076, 202715, 196019],
    skip: [103576, 74981, 2579098, 2984447],
  },
  {
    slug: "ge",
    title: "〜げ",
    meaning: "-looking; with an air of",
    formation: ["い-adjective without い + げ", "な-adjective or noun + げ (不安げ, 満足げ)", "Set forms: ありげ, 〜たげ (言いたげ)"],
    explanation: [
      "げ describes the look or air a person gives off: 寂しげな目, lonely-looking eyes. The result is a な-adjective, so it's げな before a noun and げに before a verb: 寂しげに笑った, (he) smiled with a lonely air.",
      "It means much the same as そう (寂しそう) but it's literary and used mostly for feelings that show on a face or in a manner. A few words also describe things, such as 怪しげな店, a dubious-looking shop, but you can't use it freely that way: おいしそうなケーキ can't become おいしげなケーキ.",
    ],
    notes: ["Used about your own feelings it sounds odd, because it's an outside view of someone."],
    accept: { げに: ["そうに"], げな: ["そうな"] },
    match: [
      { before: [(t) => t.pos === "形容詞" || t.pos === "名詞" || t.s === "あり"], blank: [all(pos("名詞", "接尾"), word("げ")), word("に", "な", "で")], after: [not(word("は", "も"))] },
      { before: [pos("形容詞")], blank: [word("げに")] },
    ],
    choices: (answer) => {
      const last = textOf(answer).slice(-1);
      return [`向け${last}`, `っぱなし${last}`, `まみれ${last}`];
    },
    prefer: [3450165, 209360, 3475243, 146991, 93038, 105219, 100488, 100230],
    skip: [75757, 74345, 114498, 138378, 11485777],
  },
  {
    slug: "nomi-narazu",
    title: "〜のみならず",
    meaning: "not only … but also (formal)",
    formation: ["Noun + のみならず", "Verb / い-adjective plain form + のみならず", "Noun / な-adjective + である + のみならず"],
    explanation: [
      "のみならず is the formal, written version of だけでなく: 子供のみならず大人にも人気がある, it's popular not only with children but with adults too. のみ is a formal \"only\", and ならず is an old negative.",
      "The second part usually has も, までも or さえ, which adds the further item. You'll meet it in newspapers, essays and speeches; in conversation use だけじゃなくて.",
    ],
    notes: ["It can also start a sentence as a connecting word: のみならず、…, \"and not only that, …\"."],
    accept: { のみならず: ["だけでなく", "だけではなく", "ばかりでなく", "ばかりか"] },
    match: { blank: [particle("のみ", "副助詞"), word("なら"), word("ず")] },
    choices: ["に限って", "を問わず", "のおかげで"],
    prefer: [109706, 119581, 150658, 94655],
    skip: [122222],
  },
  {
    slug: "bakari-ka",
    title: "〜ばかりか",
    meaning: "not only … but even",
    formation: ["Verb / い-adjective plain form + ばかりか", "な-adjective + な / である + ばかりか", "Noun (+ である) + ばかりか"],
    explanation: [
      "ばかりか gives one fact and then tops it with another that goes further: 彼は遅刻したばかりか、宿題も忘れた, not only was he late, he forgot his homework as well. も, まで or さえ usually marks the second item.",
      "Compared with だけでなく, it carries a feeling of surprise at how far things go. Both halves must point the same way, good with good or bad with bad.",
    ],
    notes: [
      "The second half states a fact. Don't put a request or a suggestion there; use だけでなく for that.",
      "ばかりに looks similar but means \"simply because\".",
    ],
    accept: { ばかりか: ["ばかりでなく", "だけでなく", "だけではなく", "のみならず"] },
    match: { blank: [particle("ばかり", "副助詞"), all(pos("助詞"), word("か"))] },
    en: /\b(not only|not merely|besides|as well as|not only that)\b/i,
    choices: ["ばかりに", "だけに", "ばかりで"],
    prefer: [87071, 87093, 77385, 147996, 177878, 80010, 205522],
    skip: [115333],
  },
  {
    slug: "ni-kagitte",
    title: "〜に限って",
    meaning: "of all times; just when; … of all people (would not)",
    formation: ["Noun + に限って", "Clause + とき / 日 + に限って"],
    explanation: [
      "に限って singles out one case. With a time, it complains that something happens on exactly the wrong occasion: 傘を忘れた日に限って雨が降る, it always rains on the very day I forget my umbrella.",
      "With a person or an organisation you trust, plus a negative, it says \"not them, of all people\": あの店に限って、そんなことはしない, that shop would never do such a thing.",
    ],
    notes: [
      "It can also be a neutral \"only for\" in notices: 本日に限って半額, half price today only. に限り is the more formal form for this.",
      "Don't confuse it with に限る, \"nothing beats …\".",
    ],
    match: { blank: [particle("に", "格助詞"), word("限っ"), te] },
    choices: ["に比べて", "に加えて", "に反して"],
    prefer: [182594, 207352, 94838, 11561486, 79686, 2182977, 894637, 190546],
    skip: [207351, 236398],
  },
  {
    slug: "ni-kagirazu-not-only",
    title: "〜に限らず",
    meaning: "not limited to; not just",
    formation: ["Noun + に限らず", "Noun + に限った + ことではない (it isn't limited to …)", "Noun (+ だけ) + に限られた + ことではない / ものではない"],
    explanation: [
      "に限らず says that what follows isn't confined to the thing you named; it applies more widely. 夏に限らず、一年中楽しめる, you can enjoy it all year round, not just in summer.",
      "The noun before it is one example from a larger group, and the second half usually mentions the wider group with も, words like 広く or 誰でも, or a phrase such as 一年中. To end a sentence with the same idea, use に限ったことではない: それは日本に限ったことではない, that isn't something limited to Japan.",
    ],
    notes: [
      "だけでなく can add any extra item. に限らず widens the range from one member to the whole category.",
      "とは限らない is a different pattern: \"not necessarily\".",
    ],
    accept: { に限らず: ["だけでなく", "のみならず"] },
    match: [
      { blank: [particle("に", "格助詞"), word("限ら"), word("ず")] },
      { blank: [particle("に", "格助詞"), word("限っ"), ta], after: [word("こと")] },
      { blank: [particle("に", "格助詞"), word("限ら"), word("れ"), ta], after: [word("こと", "もの"), word("で"), word("は")] },
    ],
    choices: (answer) => (textOf(answer).endsWith("ず") ? ["に比べて", "に応じて", "に反して"] : ["に比べた", "に応じた", "に反した"]),
    prefer: [224227, 216804, 76755],
  },
  {
    slug: "wo-komete",
    title: "〜を込めて",
    meaning: "with (feeling) put into it",
    formation: ["Noun (feeling, strength) + を込めて", "Noun + を込めた + Noun"],
    explanation: [
      "込める means to put something inside. を込めて says that you do something with a feeling or your strength poured into it: 感謝を込めて手紙を書いた, I wrote the letter with gratitude.",
      "Only a small group of nouns is used: 心, 愛, 感謝, 願い, 祈り, 怒り, 力, 意味 and similar words. The verb that follows is something you do or make on purpose, such as writing, singing, cooking or looking at someone.",
    ],
    notes: ["心を込めて is a set phrase, \"with all one's heart\". The verb is written either 込めて or こめて."],
    match: { blank: [particle("を", "格助詞"), word("込め", "こめ"), te] },
    choices: ["をめぐって", "を除いて", "を問わず"],
    prefer: [1046243, 10938384, 194731, 94686, 88155, 145583, 99760, 88589],
    // 235437 has ２人 read as ににん.
    skip: [75886, 113761, 235437],
  },
  {
    slug: "to-douji-ni",
    title: "〜と同時に",
    meaning: "at the same time as; as soon as; as well as being",
    formation: ["Verb dictionary form / た-form + と同時に", "Noun + と同時に", "い-adjective + と同時に", "Noun / な-adjective + である + と同時に"],
    explanation: [
      "同時 is \"the same time\". After an action, と同時に says that a second thing happens at that very moment: ドアを開けると同時に電話が鳴った, the phone rang just as I opened the door.",
      "After an adjective or である, it puts two qualities side by side, both true at once: 先生であると同時に母でもある, she's a teacher and also a mother. The two can be in contrast.",
    ],
    notes: ["たとたん also links two moments, but there the second event is a surprise and comes just after. と同時に is neutral, and the second half can be something you do on purpose."],
    match: { blank: [all(pos("助詞"), word("と")), word("同時に")] },
    choices: ["に反して", "に先立って", "くらいなら"],
    prefer: [11031636, 11005076, 109218, 188915, 897422, 96830, 107631, 1154113],
    skip: [11031640, 6849955],
  },
  {
    slug: "kara-shite",
    title: "〜からして",
    meaning: "even … (to begin with); judging from",
    formation: ["Noun + からして"],
    explanation: [
      "からして picks out one basic or obvious thing and says that even that is so, let alone the rest: この店は入り口からして高級だ, even the entrance to this shop is luxurious. What follows is often a criticism, but it can be praise.",
      "It can also name the evidence for a judgement: あの表情からして、知っていたのだろう, judging from that expression, (he) probably knew. The second half is then a guess or a conclusion.",
    ],
    notes: [
      "For the \"judging from\" use, からすると and から見て work too. The \"even …, to begin with\" use belongs to からして.",
      "Don't read 人からしてもらう this way: there it's から (from) plus してもらう (have someone do).",
    ],
    match: { before: [noun], blank: [particle("から", "格助詞"), word("し"), te], after: [not(word("もらい", "もらう", "貰い"))] },
    choices: ["からには", "に反して", "をめぐって"],
    prefer: [11023139, 98532, 221118],
    skip: [390414, 211106],
  },
  {
    slug: "kara-miru-to",
    title: "〜から見ると / 〜からすると",
    meaning: "from the viewpoint of; judging from",
    formation: ["Noun + から見ると / から見れば / から見て", "Noun + からすると / からすれば"],
    explanation: [
      "These phrases say whose eyes, or which standard, a judgement comes from: 親から見ると、まだ子供だ, from a parent's point of view, (she's) still a child. The noun can be a person, a position (立場, 観点) or a measure (基準).",
      "They also introduce evidence: この様子からすると、もう帰ったようだ, judging by the look of things, (they) seem to have gone home already. In both uses the second half is an opinion or a guess, not a plan or a request.",
    ],
    notes: [
      "から見ると still has its literal use, \"when seen from\": 遠くから見ると, seen from a distance. からすると doesn't.",
      "にとって is about what matters or applies to someone (私にとって大切だ). から見ると is about how something looks to them.",
    ],
    accept: { から見る: ["からする"], から見れ: ["からすれ"] },
    match: [
      { before: [(t) => t.pos === "名詞"], blank: [particle("から", "格助詞"), all(verb, word("見る"))], after: [particle("と", "接続助詞")] },
      { before: [(t) => t.pos === "名詞"], blank: [particle("から", "格助詞"), all(verb, word("見れ"))], after: [word("ば")] },
    ],
    // Not the literal "seen from a distance, from the air".
    en: /\b(point of view|in my eyes|standards|relative to|judging from)\b/i,
    choices: (answer) => (textOf(answer).endsWith("れ") ? ["を除け", "に加えれ", "に反すれ"] : ["を除く", "に加える", "に反する"]),
    prefer: [225407, 162527, 167913, 146984, 167062, 138332, 223145, 175489],
    // ソフトウェアのは isn't good Japanese.
    skip: [121476],
  },
  {
    slug: "ni-shitara",
    title: "〜にしたら / 〜にすれば",
    meaning: "from …'s point of view; for (that person)",
    formation: ["Noun (person) + にしたら", "Noun (person) + にすれば", "Noun (person) + にしてみれば / にしてみたら"],
    explanation: [
      "These put you in someone's place to say how they must feel: 親にしたら、心配なのは当然だ, for a parent, it's only natural to worry. The てみる versions, にしてみれば and にしてみたら, mean the same and are very common; they add \"if you try seeing it their way\".",
      "The noun is a person or a group, often someone other than the speaker, and the second half describes that person's likely feelings or judgement.",
    ],
    notes: [
      "から見ると can take any viewpoint or standard, such as 基準 or 科学. にしたら needs someone who can feel.",
      "にしては is unrelated in meaning: 子供にしては means \"for a child\", compared with what you'd expect.",
    ],
    accept: { にしてみれば: ["にすれば", "にしたら", "にしてみたら"] },
    match: [
      { before: [(t) => t.pos === "名詞"], blank: [particle("に", "格助詞"), word("し"), te, word("みれ"), word("ば")] },
    ],
    choices: ["に比べれば", "に加えれば", "に代われば"],
    prefer: [4795],
  },
];
