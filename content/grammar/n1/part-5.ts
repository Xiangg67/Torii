import { all, any, aux, base, noun, particle, verb, word, type Pred } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, te, textOf, type GrammarSource } from "../source";

const naiAux = aux("ない", "ない");
/** ない as kuromoji tags it after も or でも: an adjective or an auxiliary. */
const finalNai: Pred = (t) => t.base === "ない" && t.s === "ない";
const mo = particle("も");

export const points: GrammarSource[] = [
  {
    slug: "mono-demo-nai",
    title: "〜ないものでもない / 〜ないでもない",
    meaning: "it's not impossible that; can't say … not",
    formation: ["Verb ない-form + ものでもない", "Verb ない-form + でもない", "Verb ない-form (ない → なく) + もない"],
    explanation: [
      "Two negatives that add up to a cautious, partial yes. 引き受けないものでもない means \"it's not as if I'd refuse to take it on\": given the right conditions, I might.",
      "〜ないものでもない is about a possibility and often follows a condition such as 〜ば or 〜によっては. 〜ないでもない and 〜なくもない are the shorter, more common relatives, used especially with 分かる, 気がする and できる: 分からないでもない is \"I can sort of see it\".",
    ],
    notes: [
      "The speaker is holding back. If you simply agree, a plain 分かる is warmer; 分からないでもない usually leads into a \"but\".",
      "N2's 〜ないことはない also admits a possibility, but it is more neutral. 〜ないものでもない sounds stiff and a little grudging.",
    ],
    accept: { ないでもない: ["なくもない", "ないこともない"], なくもない: ["ないでもない", "ないこともない"] },
    match: [
      { before: [verb], blank: [naiAux, any(word("もの"), word("もん")), particle("でも"), finalNai] },
      { before: [verb], blank: [naiAux, any(word("もの"), word("もん")), word("で"), mo, finalNai] },
      { before: [verb], blank: [naiAux, particle("でも"), finalNai] },
      { before: [verb], blank: [aux("ない", "なく"), mo, finalNai] },
    ],
    choices: ["ないに違いない", "なければならない", "なくてもいい"],
    prefer: [178000, 178704],
  },
  {
    slug: "nai-made-mo",
    title: "〜ないまでも",
    meaning: "even if not (as much as) …, at least …",
    formation: ["Verb ない-form + までも", "Often: … とは言わないまでも / とは言えないまでも"],
    explanation: [
      "Names a high mark that isn't quite reached, then says what is true at a lower one. 毎日とは言わないまでも、週に一度は掃除してほしい: I won't say every day, but I'd like you to clean at least once a week.",
      "The first part is the stronger claim and the second the more modest one on the same scale: \"hot\" and then \"warm\", \"excellent\" and then \"pretty good\". The second part often has 少なくとも, せめて or ぐらいは.",
    ],
    notes: ["Don't mix it up with 〜までもない (there's no need to). 言うまでもなく is \"needless to say\"; 言わないまでも is \"without going so far as to say\"."],
    match: { before: [verb], blank: [naiAux, particle("まで"), mo] },
    choices: ["ないことには", "ないばかりに", "ないうちに"],
    prefer: [178480, 147478, 169742, 109172, 115375, 113886, 191656],
    skip: [88065, 102552, 191971, 92922, 92923, 93799, 113884],
  },
  {
    slug: "to-ittara-nai",
    title: "〜といったらない / 〜ったらありゃしない",
    meaning: "indescribably; … beyond words",
    formation: ["い-adjective (plain) + といったらない", "Noun + といったらない", "Casual: い-adjective + ったらない / ったらありゃしない", "Noun + といったら (rest left unsaid)"],
    explanation: [
      "Says that something is so extreme there are no words for it. The noun is often an adjective turned into one with さ: その部屋の汚さといったらない, that room is dirty beyond description.",
      "In speech といったら shrinks to ったら, and ない is often replaced by the emphatic ありゃしない: うるさいったらありゃしない, it's unbelievably noisy. This casual version is nearly always a complaint, while 〜といったらない can also be used for good things.",
      "A speaker can also stop at といったら and leave the rest to the listener: あの時のうれしさといったら。 (How happy I was!)",
    ],
    notes: ["It expresses a feeling, not a measurement, so it doesn't fit in objective reports."],
    match: [
      { blank: [word("いっ"), word("たら"), word("ありゃ"), word("し"), finalNai] },
      { before: [noun], blank: [particle("と"), word("いっ", "言っ"), word("たら")], after: [word("。", "！", "・", "…", "ない")] },
      { before: [word("こと")], blank: [particle("と"), word("いっ", "言っ"), word("たら")], after: [word("。", "！", "・", "…", "ない")] },
    ],
    choices: (answer) => (answer[0].s === "と" ? ["とはいえ", "としても", "にしては"] : ["いとは限らない", "いわけがない", "いほどではない"]),
    prefer: [10660138, 11438136, 229579, 11285951, 217659, 3467044, 115816],
    readings: { 3467044: { 悪: "わる" } },
  },
  {
    slug: "te-made",
    title: "〜までして / 〜てまで",
    meaning: "even to the extent of; going so far as to",
    formation: ["Verb て-form + まで", "Noun + までして"],
    explanation: [
      "Marks an extreme step taken to reach a goal. The main clause then says whether it's worth it: 借金してまで旅行したくない, I don't want to travel badly enough to go into debt for it.",
      "The step has to be a real sacrifice or something people normally wouldn't do. The main clause is typically 〜たくない, 〜ことはない or 〜必要はない, but it can also report that someone did it: 仕事を休んでまで来てくれた, he even took time off work to come.",
      "With a noun, use までして: 徹夜までして仕上げた, I went as far as staying up all night to finish it.",
    ],
    notes: ["Extra も (〜てまでも) only adds emphasis. Compare 〜てでも, which shows resolve to do something by any means: 借金してでも行きたい."],
    match: { before: [any(verb, aux("れる"), aux("せる"))], blank: [te, particle("まで")] },
    choices: ["{te}こそ", "{te}ばかり", "{te}はじめて"],
    prefer: [149899, 123838, 75891, 153003, 175451, 108536, 105214, 88954],
  },
  {
    slug: "to-wa-surprise",
    title: "〜とは",
    meaning: "to think that …!; I never expected …",
    formation: ["Verb / い-adjective (plain form) + とは", "Noun / な-adjective (+ だ) + とは"],
    explanation: [
      "Holds up a fact as surprising, impressive or shocking. The reaction may follow, as in こんなに早く終わるとは、驚いた (I'm amazed it finished this early), or it may be left unsaid: こんなに早く終わるとは。",
      "まさか often opens the sentence. Particles such as ね or な can follow とは when it ends the sentence: ここで会うとはね, fancy meeting you here.",
      "The second part is the speaker's judgement or feeling: that someone is rude, careless or rich, or that the speaker never dreamed of it.",
    ],
    notes: [
      "The everyday spoken equivalent is 〜なんて. とは is a little more formal and weighty.",
      "とは has another job: defining a word (\"X is …\"). There it follows the bare word being explained.",
    ],
    match: { before: [any(verb, all((t) => t.pos === "助動詞", (t) => ["だ", "た", "ない"].includes(t.s)))], blank: [particle("と"), particle("は")] },
    en: /\b(fancy|never (thought|dreamed)|to think|surprised|can't believe|careless|must be|nerve)\b/i,
    choices: ["には", "では", "かは"],
    prefer: [193150, 11563175, 2036657, 148983, 10990585, 204358, 1592992, 1142559],
  },
  {
    slug: "to-miete",
    title: "〜とみえる / 〜とみえて",
    meaning: "it seems that; apparently",
    formation: ["Plain form + とみえる", "Plain form + とみえて、…", "Noun / な-adjective + だ + とみえる"],
    explanation: [
      "A guess drawn from what you can observe. 疲れていたとみえて、彼はすぐに寝てしまった: he must have been tired, as he fell asleep at once.",
      "In the 〜とみえて form, the guess comes first and the evidence after it. With とみえる at the end, the evidence is in the context.",
    ],
    notes: [
      "It is about other people and things, not your own feelings. It sounds more literary than 〜ようだ or 〜らしい.",
      "It can be written 〜と見える. Don't confuse it with the literal use after sound-symbolic adverbs, as in はっきりと見える (can be seen clearly).",
    ],
    match: [
      { before: [any(verb, naiAux, aux("た"), aux("だ", "だ"), aux("だ", "な"))], blank: [particle("と"), all(base("見える", "みえる"), word("見える", "みえる", "見えて", "みえて"))] },
      { before: [any(verb, naiAux, aux("た"), aux("だ", "だ"))], blank: [particle("と"), word("見え", "みえ"), any(te, aux("ます", "ます"))] },
    ],
    choices: (answer) => (answer.at(-1)?.s === "ます" ? ["とは限りません", "わけがありません", "ことにします"] : ["とは限らない", "わけがない", "ことにする"]),
    prefer: [2238225, 1821942],
    skip: [229782, 174602, 10188191, 2480826],
  },
  {
    slug: "kirai-ga-aru",
    title: "〜きらいがある",
    meaning: "have a (regrettable) tendency to",
    formation: ["Verb dictionary form + きらいがある", "Verb ない-form + きらいがある", "Noun + の + きらいがある"],
    explanation: [
      "Points out an undesirable tendency in a person, group or way of thinking. 彼は物事を悪く考えるきらいがある: he tends to look on the dark side.",
      "It's a detached criticism in a formal or written style, so it is mostly said of other people and general trends. It's about a built-in inclination, not a temporary state: for \"I've been catching colds a lot lately\", use 〜がち instead.",
    ],
    notes: ["It never describes a good tendency. The kanji is 嫌い, but the sense here is a tendency, not dislike, and it is usually written in kana."],
    match: { before: [any(verb, naiAux, particle("の"))], blank: [word("きらい", "嫌い"), particle("が"), word("ある")] },
    choices: ["はずがない", "必要がある", "ふりをする"],
    prefer: [869788, 76676],
  },
  {
    slug: "kono-ue-nai",
    title: "この上ない / この上なく",
    meaning: "nothing could be more …; extremely",
    formation: ["この上ない + Noun", "この上なく + adjective / verb", "い-adjective + こと + この上ない", "な-adjective + な + こと + この上ない"],
    explanation: [
      "Literally \"there is nothing above this\": the highest degree there is. この上ない喜び is \"the greatest joy\", and この上なく美しい is \"as beautiful as can be\".",
      "After an adjective + こと it closes the sentence with force: 不便なことこの上ない, it couldn't be more inconvenient. An added も (この上もない) makes no difference to the meaning.",
    ],
    notes: ["It's formal and expresses a personal feeling, good or bad. 〜といったらない is similar, but more conversational and often a complaint."],
    match: [
      { blank: [any(word("この上ない", "この上なく"))] },
      { blank: [word("この"), word("上", "うえ"), all(base("ない"), word("ない", "なく"))] },
      { blank: [word("この"), word("上", "うえ"), mo, all(base("ない"), word("ない", "なく"))] },
    ],
    choices: (answer) => (textOf(answer).endsWith("く") ? ["仕方なく", "間もなく", "それとなく"] : ["仕方ない", "間もない", "頼りない"]),
    prefer: [200092, 216440, 76097, 209787, 125120, 198834, 218616, 92876],
  },
  {
    slug: "katagata",
    title: "〜がてら / 〜かたがた",
    meaning: "while also; combining … with",
    formation: ["Verb stem + がてら", "Noun (する-noun) + がてら", "Noun + かたがた (formal)"],
    explanation: [
      "One outing or action serves two purposes. 散歩がてら本屋に寄る is \"drop by the bookshop while out for a walk\". The main clause is often a verb of going, such as 行く, 寄る or 歩く.",
      "がてら is friendly and everyday. かたがた does the same job in formal speech and letters, with a small set of polite nouns: お礼かたがた (partly to say thank you), ご挨拶かたがた, ご報告かたがた.",
    ],
    notes: ["〜ながら only says that two things happen at the same time, such as listening to music while eating. With がてら, a single trip or action kills two birds with one stone."],
    accept: { 6738903: ["かたがた"], 8748068: ["かたがた"] },
    match: [{ blank: [word("が"), word("てら")] }, { blank: [word("がてら")] }, { before: [noun], blank: [word("かたがた")] }],
    choices: ["がちに", "っぱなし", "まみれ"],
    prefer: [6738911, 6738893, 6738903, 8748068, 75639],
  },
  {
    slug: "mamire",
    title: "〜まみれ",
    meaning: "covered in (dirt, sweat, blood …)",
    formation: ["Noun + まみれ", "Noun + まみれ + の + Noun", "Noun + まみれ + で / に / だ"],
    explanation: [
      "The surface of something, often a body or clothes, is smeared all over with something unpleasant. It goes with liquids and fine stuff that sticks: 泥, 汗, 血, 油, ほこり. 汗まみれのシャツ is a sweat-soaked shirt.",
      "It behaves like a noun, so add の before another noun and だ at the end of a sentence.",
    ],
    notes: [
      "〜だらけ is wider: it also covers things that are merely numerous (間違いだらけ, full of mistakes) or part of the thing itself (しわだらけ, wrinkled), where まみれ doesn't work.",
      "Some abstract uses exist, such as 借金まみれ (up to one's ears in debt).",
    ],
    match: [{ before: [noun], blank: [word("まみれ")] }, { blank: [word("泥まみれ")] }],
    choices: (answer) => ["がてら", "がち", "っぱなし"].map((s) => textOf(answer).replace("まみれ", s)),
    prefer: [2698364, 11456086, 9845445, 116601, 210155, 10735611, 8580402, 117834],
    skip: [117867, 4212812, 11285940],
  },
  {
    slug: "zukume",
    title: "〜ずくめ",
    meaning: "entirely; nothing but",
    formation: ["Noun + ずくめ", "Noun + ずくめ + の + Noun", "Noun + ずくめ + だ"],
    explanation: [
      "Everything is of one kind from start to finish. With colours it describes clothes: 黒ずくめ is \"dressed all in black\". With events it means one after another: いいことずくめの一年, a year of nothing but good things.",
      "It's limited to a fairly small group of nouns. Common ones are 黒, いいこと, 結構, 規則 (規則ずくめの生活, a life ruled by regulations) and ごちそう.",
    ],
    notes: [
      "まみれ is for a dirty substance stuck to a surface and だらけ usually sounds negative. ずくめ is neutral or positive just as often.",
      "You may also see it spelled づくめ or 尽くめ.",
    ],
    match: [
      { before: [noun], blank: [word("ずくめ", "づくめ", "尽くめ")] },
      // 尽くめだった is split 尽く + めだっ + た.
      { blank: [word("尽く"), word("めだっ"), aux("た", "た")] },
    ],
    choices: (answer) => ["がてら", "次第", "っぱなし"].map((s) => (textOf(answer).endsWith("だった") ? `${s}だった` : s)),
    prefer: [8950243, 11147921, 90074, 231015, 107240],
    readings: { 11147921: { 尽く: "ずく" } },
  },
  {
    slug: "meku",
    title: "〜めく",
    meaning: "have a touch of; have the air of",
    formation: ["Noun + めく", "Noun + めいた + Noun", "Noun + めいて + くる / いる"],
    explanation: [
      "Turns a noun into a verb meaning that something shows signs of it or gives off its feel. 春めく is \"to become spring-like\", said when the first signs of spring appear.",
      "Before a noun it is normally めいた: 謎めいた人 (a mysterious person), 皮肉めいた言い方 (a rather sarcastic way of speaking). With seasons it is usually めいてくる.",
    ],
    notes: [
      "It only joins certain nouns: 春, 秋, 謎, 皮肉, 冗談, 説教 and a few more. Learn them as set pairs.",
      "〜っぽい is casual and attaches much more freely. めく is literary and suggests an atmosphere.",
    ],
    match: [
      { before: [noun], blank: [all(verb, word("めい")), any(te, aux("た", "た"))] },
      { blank: [word("秋めい", "春めい", "夏めい", "冬めい", "謎めい"), any(te, aux("た", "た"))] },
      // なぞめいた in kana is split な + ぞめい + た.
      { blank: [word("な"), word("ぞめい"), aux("た", "た")] },
    ],
    choices: (answer) => ["がっ", "ぶっ", "び"].map((s) => textOf(answer).replace("めい", s)),
    prefer: [194414, 112478, 118959, 208941, 230945, 203905, 117524],
  },
  {
    slug: "ppanashi",
    title: "〜っぱなし",
    meaning: "leaving … on / as it is; … the whole time",
    formation: ["Verb stem + っぱなし", "Verb stem + っぱなし + に + する", "Verb stem + っぱなし + で / だ"],
    explanation: [
      "There are two uses. The first is doing something and not putting it right afterwards: 電気をつけっぱなしで寝た, I fell asleep with the light on. It usually implies carelessness.",
      "The second is one state or action carrying on without a break: 一日中立ちっぱなしだった, I was on my feet all day.",
    ],
    notes: [
      "〜たまま simply reports an unchanged state. 〜てある says something was done on purpose. っぱなし in its first use suggests it should have been dealt with.",
      "It comes from 放す (to let go), so you'll also see 〜っ放し, as in 開けっ放し.",
    ],
    match: { blank: [word("っぱなし")] },
    choices: ["がてら", "ずくめ", "がち"],
    prefer: [115602, 10801990, 137068, 1015161, 1116652, 95648, 125420, 193880],
  },
  {
    slug: "nari-ni",
    title: "〜なりに / 〜なりの",
    meaning: "in one's own way; as far as … can",
    formation: ["Noun + なりに + verb / adjective", "Noun + なりの + Noun", "Verb / い-adjective (plain form) + なりに / なりの (less common)"],
    explanation: [
      "Measures something by the person's own standards or abilities. 子供なりに考えた means the child thought it through as well as a child can. なりに modifies a verb or adjective, なりの a noun: 私なりの答え, my own answer.",
      "It accepts that there are limits and still gives credit for what is done within them. Said about yourself, 私なりに頑張りました sounds modest: \"I did my best, for what it's worth\".",
    ],
    notes: [
      "Because it hints at limits, 先生なりに or 社長なりに said to a superior is rude.",
      "それなりに is a set phrase: \"in its way\", \"reasonably\". This なり is separate from 〜なり meaning \"as soon as\".",
    ],
    match: { before: [noun], blank: [particle("なり"), word("に", "の")] },
    choices: (answer) => ["まで", "ずくめ", "がち"].map((s) => s + answer[1].s),
    prefer: [9252118, 236838, 98618, 206510, 8467988, 76023, 10071028, 203689],
  },
  {
    slug: "tsu-tsu",
    title: "〜つ〜つ",
    meaning: "back and forth; now … now …",
    formation: ["Verb stem + つ + opposite verb stem + つ", "Verb stem + つ + passive verb stem + つ"],
    explanation: [
      "Two contrasting actions alternate or go both ways. 行きつ戻りつ is walking to and fro, and 追いつ追われつ is now chasing, now being chased.",
      "The pair is either two opposite verbs (行く and 戻る) or one verb and its own passive (持つ and 持たれる). 持ちつ持たれつ, literally \"holding and being held\", is the everyday one: a relationship of give and take.",
    ],
    notes: [
      "This is an old pattern that survives in fixed pairs, so don't build new ones. For ordinary verbs use 〜たり〜たりする.",
      "It is unrelated to 〜つつ (while, although).",
    ],
    match: [
      { blank: [stem, word("つ"), verb, word("つ")] },
      { blank: [stem, word("つ"), verb, verb, word("つ")] },
    ],
    choices: (answer) => {
      if (answer[0].s === "行き") return ["行こうがもどろうが", "行くかもどるか", "行かずもどらず"];
      if (answer[0].s === "見え") return ["見えようが隠れようが", "見えるか隠れるか", "見えず隠れず"];
      return ["持とうが持たれようが", "持つか持たれるか", "持たず持たれず"];
    },
    prefer: [9710934, 143470, 100292, 141104, 12070388, 78087, 76322],
  },
  {
    slug: "tomo-naku",
    title: "〜ともなく / 〜ともなしに",
    meaning: "without really meaning to; from no particular …",
    formation: ["Verb dictionary form + ともなく / ともなしに + verb", "Question word (+ particle) + ともなく"],
    explanation: [
      "With verbs such as 見る, 聞く and 考える, it means doing something without any real aim. 見るともなくテレビを見ていた: I was watching television without really watching it. The same or a related verb often comes back in the main clause.",
      "After a question word it means that the place, person or time can't be pinned down. どこからともなく is \"from out of nowhere\" and 誰からともなく is \"without anyone in particular starting it\".",
    ],
    notes: ["It's literary. Don't confuse it with 〜ことなく, which means \"without doing\": 見ることなく is \"without looking\", while 見るともなく does involve looking, just absent-mindedly."],
    match: [
      { before: [any(dictionaryForm, particle("から"), particle("に"))], blank: [word("とも"), word("なく")] },
      { before: [any(dictionaryForm, particle("から"), particle("に"))], blank: [word("とも"), word("なし"), word("に")] },
      { before: [dictionaryForm], blank: [particle("と"), mo, word("なく")] },
    ],
    choices: ["までもなく", "ことなく", "とはいえ"],
    prefer: [91995, 2945150, 1181145, 97767, 111672],
  },
];
