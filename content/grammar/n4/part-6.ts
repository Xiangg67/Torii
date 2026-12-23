import { all, any, aux, base, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, te, textOf, type GrammarSource } from "../source";

const ka = particle("か", "副助詞");
const kudasai: Pred = (t) => t.pos === "動詞" && (t.s === "ください" || t.s === "下さい");
const questionWords = ["何", "なに", "なん", "誰", "だれ", "どこ", "いつ", "どう", "どの", "どんな", "どちら", "どれ", "なぜ", "どうして", "いくつ", "いくら"];
const questionWord: Pred = (t) => questionWords.includes(t.s);
const hasNegative = (toks: Tok[]) => toks.some((t) => ["ない", "ん", "ぬ"].includes(t.base) && (t.pos === "助動詞" || t.pos === "形容詞"));
/** Words for knowing, asking and deciding, which take an embedded question. */
const knowing = base("知る", "分かる", "わかる", "教える", "覚える", "決める", "聞く", "忘れる", "尋ねる", "思い出す", "ご存知");
/** A counter, or a number that carries its own counter (四つ). */
const amount: Pred = (t) => (t.pos === "名詞" && t.d1 === "接尾" && /^(時間|年|日|人|円|回|冊|杯|本|匹|枚|キロ|ドル|台|歳|年間|週間|か月|ヶ月)$/.test(t.s)) || /^[二三四五六七八九]つ$/.test(t.s);
/** 間 as a word of its own. The dictionary reads it ま, so each kanji sentence corrects that in `readings`. */
const aidaNoun: Pred = all(word("間", "あいだ"), pos("名詞"));
/** What 間 (while) follows: の, 着る, いる, いない. Not the いう of あっという間. */
const beforeAida: Pred = any(particle("の"), all(dictionaryForm, not(base("いう", "言う"))), aux("ない", "ない"));
/** お待ち, お話し: お and a verb's stem as one word. */
const politeStem: Pred = (t) => /^お.+[いきしちみりけえせめれ]$/.test(t.s) && t.pos === "名詞";
const o = word("お");
const bareStem: Pred = (t) => (stem(t) || t.pos === "名詞") && /[いきしちみりけえせめれ]$/.test(t.s);

export const points: GrammarSource[] = [
  {
    slug: "sasete-kudasai",
    title: "〜させてください",
    meaning: "please let me …; allow me to …",
    formation: [
      "する → させてください",
      "る-verb: 考える → 考えさせてください",
      "う-verb: 話す → 話させてください, 使う → 使わせてください",
      "くる → 来(こ)させてください",
    ],
    explanation: [
      "This is the causative (let or make someone do) in its て-form, plus ください. Word for word it says \"please let me do\", and it's a polite way to ask for permission or to offer something: 写真を撮らせてください, please let me take a photo.",
      "Compare the plain て-form: 考えてください asks the other person to think; 考えさせてください asks them to let you think. The causative turns the action back to the speaker.",
    ],
    notes: [
      "う-verbs take せて after the あ-sound form, so not every verb shows させて: 行かせてください, please let me go.",
      "For an even humbler request, people say 〜させていただけませんか.",
    ],
    match: [
      { blank: [all(verb, base("する"), word("さ")), base("せる"), te, kudasai] },
      { before: [verb], blank: [all(verb, base("させる")), te, kudasai] },
      { before: [all(verb, not(base("する")))], blank: [all(verb, base("せる")), te, kudasai] },
    ],
    en: /\b(let|allow) me\b/i,
    choices: (answer) => {
      const end = answer[answer.length - 1].s;
      if (answer[0].base === "せる") return [`ないで${end}`, `せないで${end}`, `れて${end}`];
      return answer[0].base === "する" ? [`して${end}`, `しないで${end}`, `させないで${end}`] : [`て${end}`, `ないで${end}`, `させないで${end}`];
    },
    prefer: [229187, 3312291, 201626, 9251559, 1882978, 11526606, 173475, 10458329],
    skip: [10032517, 216100],
  },
  {
    slug: "ka-or",
    title: "〜か (or)",
    meaning: "or, between choices",
    formation: ["Noun + か + Noun", "Plain verb + か + plain verb + か"],
    explanation: [
      "か between two nouns means \"or\": 水かお茶を飲みます, I'll drink water or tea. Only one of the choices is meant. Compare と, which joins both: 水とお茶, water and tea.",
      "Particles such as を, に or で come once, after the last noun. For \"either … or …\", add のどちらか: 土曜日か日曜日のどちらか, either Saturday or Sunday.",
      "With verbs, か usually follows each choice: 行くか休むか決めます, I'll decide whether to go or take the day off.",
    ],
    notes: ["To join two whole questions, use それとも: 行きますか、それとも帰りますか, will you go, or go home?"],
    match: [
      { before: [all(noun, not(questionWord))], blank: [ka], after: [noun] },
      { before: [any(pos("名詞", "接尾"), all(noun, not(questionWord)))], blank: [ka], after: [pos("名詞", "数")] },
      { before: [dictionaryForm], blank: [ka], after: [all(verb, dictionaryForm)] },
    ],
    require: (toks) => !toks.some((t) => /^(どちら|どっち|知る|わかる|分かる|何)$/.test(t.base)),
    en: /\bor\b/i,
    choices: ["と", "も", "の"],
    prefer: [8729175, 8967759, 111293, 161228, 110308, 6399862, 126485, 147768],
    skip: [224938, 8729179],
  },
  {
    slug: "embedded-question",
    title: "疑問詞 + 〜か",
    meaning: "a question inside a sentence: (I don't know) who, what, where …",
    formation: ["Question word + … plain form + か + 知っています / 分かりません / 教えてください …", "Noun / な-adjective + か (だ is usually dropped): 誕生日がいつか知っています"],
    explanation: [
      "To put a question such as \"where does he live?\" inside a longer sentence, end it in the plain form and add か: どこに住んでいるか知っています, I know where he lives.",
      "The part before か is a complete small question with its own question word (何, 誰, どこ, いつ, どう …). After it comes a verb of knowing, asking, telling, deciding or remembering. Unlike English, the word order inside doesn't change.",
    ],
    notes: [
      "You'll often see のか instead of か: なぜ遅れたのか教えてください, please tell me why you were late. It has the explaining feel of んです.",
      "If there's no question word in the question, use 〜かどうか.",
    ],
    match: [
      { before: [any(verb, pos("助動詞"), noun, pos("形容詞"), pos("名詞", "接尾"))], blank: [ka], after: [knowing] },
      { before: [any(verb, pos("助動詞"), noun, pos("形容詞"), pos("名詞", "接尾"))], blank: [ka], after: [any(pos("記号", "読点"), word("まだ", "今")), knowing] },
    ],
    require: (toks) => toks.some((t, i) => questionWord(t) && toks[i + 1]?.s !== "か") && !toks.some((t, i) => t.s === "どう" && toks[i + 1]?.s === "か"),
    en: /\b(what|who|where|when|why|how|which)\b/i,
    choices: ["と", "を", "から"],
    prefer: [95609, 95712, 204640, 4860, 124269, 11943419, 8559918, 1077194],
  },
  {
    slug: "ka-dou-ka",
    title: "〜かどうか",
    meaning: "whether … (or not); if …",
    formation: ["Plain verb / い-adjective + かどうか", "Noun / な-adjective + かどうか (no だ)"],
    explanation: [
      "かどうか turns a yes-no question into part of a longer sentence: 店が開いているかどうか分かりません, I don't know whether the shop is open.",
      "English often says \"if\" here, but it isn't a condition, so たら and ば don't work. If you could swap \"if\" for \"whether\", use かどうか.",
      "Use it only when the question has no question word. With 何, 誰, どこ and so on, a single か is enough: 誰が来るか分かりません, I don't know who's coming.",
    ],
    match: [{ blank: [ka, word("どう"), ka] }, { blank: [ka, word("どうか")] }],
    en: /\b(whether|if)\b/i,
    choices: ["ために", "ように", "ときに"],
    prefer: [1167603, 205839, 218865, 95517, 198486, 11352045, 8684600, 80358],
    skip: [10227919, 11101227],
  },
  {
    slug: "question-word-mo",
    title: "何も / 誰も / どこも",
    meaning: "nothing, nobody, nowhere (with a negative)",
    formation: ["何も / 誰も + negative", "どこも / どこ(へ・に)も + negative"],
    explanation: [
      "A question word plus も, followed by a negative, means \"not … any\": 何も食べませんでした, I didn't eat anything; 誰もいません, there's nobody here.",
      "Japanese needs the negative verb even though English \"nothing\" and \"nobody\" already contain one. が and を disappear with 何も and 誰も, but に, へ and で stay, just before も: どこへも行きません, I'm not going anywhere.",
    ],
    notes: ["いつも (always) isn't part of this pattern: it goes with a positive verb too."],
    accept: { どこへも: ["どこにも", "どこも"] },
    match: [
      { blank: [word("何", "なに", "誰", "だれ", "どこ"), particle("も", "係助詞")] },
      { blank: [word("どこ"), any(particle("に"), particle("へ")), particle("も", "係助詞")] },
    ],
    require: hasNegative,
    en: /\b(nothing|nobody|no one|nowhere|anything|anyone|anybody|anywhere)\b/i,
    choices: (answer) => {
      const w = answer[0].s;
      if (w === "どこ") return ["どこか", "どこから", "どこでも"];
      return [`${w}が`, `${w}か`, `${w}でも`];
    },
    prefer: [207226, 11479815, 157689, 9981739, 164785, 222846, 10990457, 8040033],
  },
  {
    slug: "question-word-demo",
    title: "何でも / いつでも / 誰でも",
    meaning: "anything, any time, anyone, anywhere (it doesn't matter which)",
    formation: ["何 / いつ / 誰 / どこ + でも"],
    explanation: [
      "A question word plus でも means \"any … at all\": 何でもいいです, anything is fine; いつでも来てください, come any time. The speaker sets no limit on the choice.",
      "It usually goes with a positive verb. Compare 誰も分かりません (nobody understands) with 誰でも分かります (anyone can understand).",
      "が, を and は disappear before でも. Other particles come in between: 誰にでも, to anyone.",
    ],
    notes: ["何でも is read なんでも. 何でもない is a set phrase meaning \"it's nothing\"."],
    match: [
      { blank: [all(word("何でも"), (t) => t.reading === "なんでも")] },
      { blank: [word("なん", "いつ", "誰", "だれ", "どこ"), particle("でも", "副助詞")] },
    ],
    en: /\b(any\w*|every\w*|whatever|whenever|whoever|wherever)\b/i,
    choices: (answer) => {
      const w = answer[0].s.replace("でも", "");
      if (w === "いつ") return ["いつ", "いつか", "いつから"];
      if (w === "どこ") return ["どこかで", "どこが", "どこから"];
      return w === "何" || w === "なん" ? ["何も", "何が", "何を"] : [`${w}も`, `${w}が`, `${w}を`];
    },
    prefer: [228821, 1401125, 3881426, 228828, 233460, 10787133, 12073034, 4216122],
    skip: [10495931],
  },
  {
    slug: "question-word-ka",
    title: "何か / 誰か / どこか",
    meaning: "something, someone, somewhere",
    formation: ["何 / 誰 / どこ / いつ + か"],
    explanation: [
      "か after a question word makes it indefinite: 何か (something), 誰か (someone), どこか (somewhere), いつか (some day). In a question they match English \"anything\", \"anyone\", \"anywhere\": 何か食べますか, will you eat anything?",
      "が and を are often left out after them: 誰か来ました, someone came. Other particles stay, after か: どこかへ行きたい, I want to go somewhere.",
      "To describe the thing, put the description after 何か and add もの or こと: 何か甘いもの, something sweet.",
    ],
    notes: ["Watch the particle: 何を食べますか asks what you'll eat; 何か食べますか asks whether you'll eat at all."],
    match: { blank: [word("何", "なに", "誰", "だれ", "どこ"), ka], after: [not(any(knowing, pos("記号")))] },
    en: /\b(some|any)(thing|one|body|where)\b/i,
    choices: (answer) => {
      const w = answer[0].s;
      if (w === "どこ") return ["どこも", "どこで", "どこに"];
      return [`${w}も`, `${w}が`, `${w}を`];
    },
    prefer: [187938, 11633325, 187170, 158161, 9276247, 214953, 3598318, 11267844],
    skip: [9868460, 10516150, 11571563],
  },
  {
    slug: "shika-nai",
    title: "〜しか〜ない",
    meaning: "only; nothing but",
    formation: ["Noun or amount + しか + negative", "Noun + に / で / から … + しか + negative"],
    explanation: [
      "しか with a negative verb means \"only\", often with a feeling of \"and that's not much\": 百円しかありません, I've only got a hundred yen. Think of it as \"there isn't anything except\".",
      "だけ also means \"only\", but it simply states the limit, and the verb stays positive: 百円だけあります. With しか the verb must be negative, although the English meaning is positive.",
      "しか replaces が, を and は. Other particles stay in front of it: ここでしか買えません, you can only buy it here.",
    ],
    match: [
      { blank: [particle("しか", "係助詞")], after: [not(word("ない"))] },
      { before: [noun], blank: [particle("しか", "係助詞")], after: [word("ない")] },
    ],
    require: hasNegative,
    en: /\b(only|nothing but|just)\b/i,
    choices: ["だけ", "も", "まで"],
    prefer: [9550016, 3597465, 197762, 11483473, 10764295, 11340630, 7577237, 228245],
  },
  {
    slug: "bakari",
    title: "〜ばかり",
    meaning: "nothing but; always doing",
    formation: ["Noun + ばかり + verb", "Verb て-form + ばかりいる"],
    explanation: [
      "ばかり says that one thing fills the whole picture, usually with a hint of criticism: 肉ばかり食べています, he eats nothing but meat. It takes the place of を or が.",
      "To say that someone does one thing all the time, put ばかりいる after the て-form: 寝てばかりいる, does nothing but sleep.",
    ],
    notes: [
      "だけ is neutral and exact: 肉だけ食べた, ate only the meat. ばかり exaggerates and complains; other things may happen too, but it feels like too much of this one.",
      "After the た-form, ばかり has a different meaning, \"have just done\": 食べたばかり.",
    ],
    accept: { ばかり: ["ばっかり"] },
    match: [
      { before: [noun], blank: [particle("ばかり", "副助詞")], after: [verb] },
      { before: [te], blank: [particle("ばかり", "副助詞")], after: [base("いる")] },
    ],
    en: /\b(nothing but|always|all the time|all day|only|keep|constantly|forever)\b/i,
    choices: ["しか", "より", "ほど"],
    prefer: [177925, 208603, 200114, 200113, 215421, 11038468, 84723, 92705],
    skip: [147362, 171723],
  },
  {
    slug: "mo-as-many-as",
    title: "数 + も",
    meaning: "as many as; as much as (that's a lot!)",
    formation: ["Number + counter + も", "何 + counter + も (many, for hours, …)"],
    explanation: [
      "も after an amount shows that the speaker finds it large: りんごを十個も食べた, I ate ten apples (ten!). English may say \"as many as\" or \"no less than\", or leave it to the tone of voice.",
      "With 何 and a counter it means a large but unstated number: 何回も, many times; 何時間も, for hours.",
      "The opposite feeling, \"that's few\", is しか with a negative: 二個しか食べなかった, I only ate two.",
    ],
    notes: ["With 一 and a negative, も means \"not even one\": 一回も行ったことがない, I've never been there even once."],
    match: { before: [amount], blank: [particle("も", "係助詞")] },
    require: (toks) => !hasNegative(toks) && !toks.some((t) => t.s === "一"),
    en: /\b(as (many|much|long) as|no less than|at least|hours|years|weeks|days|months|times|two|three|four|five|six|seven|eight|nine|ten)\b/i,
    choices: ["しか", "に", "で"],
    prefer: [118863, 101534, 10658921, 3454057, 10986145, 10917092, 2113607, 12296733],
    readings: { 12296733: { 二: "ふつ", 日: "か" } },
  },
  {
    slug: "zutsu",
    title: "〜ずつ",
    meaning: "each; at a time",
    formation: ["Amount + ずつ", "少し + ずつ, 半分 + ずつ"],
    explanation: [
      "ずつ after an amount says that the same amount is repeated. It can be shared out, so much to each person: みんなに本を二冊ずつあげた, I gave everyone two books each.",
      "Or it can be repeated over time, so much on each occasion: 毎日五ページずつ読みます, I read five pages a day. 少しずつ (little by little) is the phrase you'll meet most.",
    ],
    notes: ["Without ずつ the amount is the total: みんなに二冊あげた means two books for the whole group."],
    match: { blank: [particle("ずつ", "副助詞")] },
    en: /\b(each|every|per|at a time|by (one|bit|little)|gradual\w*|apiece)\b/i,
    choices: ["しか", "より", "ごろ"],
    prefer: [104121, 201302, 159767, 11548159, 1804094, 4332309, 200289, 10040775],
    readings: { 201302: { 一: "ひと", 人: "り" }, 1804094: { 一: "ひと", 人: "り", 二: "ふた" } },
    skip: [11121283, 146618],
  },
  {
    slug: "toka",
    title: "〜とか",
    meaning: "things like …; … or something",
    formation: ["Noun + とか (+ Noun + とか)", "Plain verb + とか"],
    explanation: [
      "とか gives examples in conversation: 犬とか猫とかが好きです, I like dogs, cats, that kind of thing. You can use it once or repeat it after every item.",
      "It does the same job as や, but it sounds casual, it can follow the last item, and it can follow verbs: 本を読むとか、映画を見るとか, reading books, watching films and so on.",
      "With a single item it makes a question or suggestion less direct: お茶とかどう?, how about tea or something?",
    ],
    match: { before: [any(noun, pos("名詞", "接尾"))], blank: [particle("とか", "並立助詞")] },
    firstMatch: true,
    require: (toks) => !toks.some((t, i) => t.s === "とか" && ["いう", "言う", "思う"].includes(toks[i + 1]?.base)),
    choices: ["しか", "ほど", "より"],
    prefer: [11020493, 10141111, 3577774, 3589999, 75517, 2233552, 3611646, 12486150],
    skip: [12779135, 10099666, 12461919, 228281],
  },
  {
    slug: "nado",
    title: "〜など",
    meaning: "and so on; such as",
    formation: ["Noun (や Noun) + など", "Noun + など + の + Noun"],
    explanation: [
      "など after a noun shows that it's an example and that there are others: りんごやバナナなど, apples, bananas and so on. It often comes at the end of a list joined with や.",
      "Particles follow it: 本や雑誌などを買いました, I bought books, magazines and so on. With の it introduces a category: 京都や奈良などの古い町, old towns such as Kyoto and Nara.",
    ],
    notes: [
      "など is fairly neutral and common in writing. とか does a similar job in casual speech.",
      "With a negative, など can also belittle something, like \"the likes of\". That's a separate use, more common at higher levels.",
    ],
    match: { before: [noun], blank: [particle("など", "副助詞")] },
    en: /\b(and so (on|forth)|etc|such as|or something|and the like)\b/i,
    choices: ["だけ", "しか", "より"],
    prefer: [166510, 160664, 95537, 159098, 83890, 1987791, 152547],
    skip: [7919863],
  },
  {
    slug: "hou-ga",
    title: "〜のほうが",
    meaning: "the more … of two",
    formation: ["Noun + の + ほうが + adjective", "Plain verb / い-adjective + ほうが + adjective", "な-adjective + な + ほうが + adjective", "B より A のほうが …"],
    explanation: [
      "ほう means \"side\". When you compare two things, のほうが marks the one that wins: 夏のほうが好きです, I like summer better.",
      "The other one, if you mention it, takes より (than): 冬より夏のほうが好きです, I like summer better than winter. The order can be switched: 夏のほうが冬より好きです means the same.",
      "Verbs go straight before ほうが, with no の: 歩くほうが早い, walking is quicker.",
    ],
    notes: [
      "The question is どちらのほうが or just どちらが: コーヒーとお茶とどちらが好きですか, which do you like better, coffee or tea?",
      "た-form + ほうがいい is advice (you'd better …).",
      "ほう is also written 方. The same kanji is read かた in 食べ方, way of eating.",
    ],
    match: { before: [any(particle("の"), all(dictionaryForm, verb))], blank: [all(word("ほう", "方"), (t) => t.reading === "ほう"), particle("が", "格助詞")] },
    require: (toks) => toks.some((t) => t.s === "より"),
    en: /\b(than|prefer|better|more)\b|\brather\b/i,
    choices: (answer) => [`${answer[0].s}に`, `${answer[0].s}で`, "ように"],
    prefer: [10901910, 156040, 9049011, 10242771, 160753, 2164579, 12982182, 9715799],
  },
  {
    slug: "hodo-nai",
    title: "〜ほど〜ない",
    meaning: "not as … as",
    formation: ["A は B ほど + negative", "Plain verb + ほど + negative: 思ったほど〜ない"],
    explanation: [
      "To say that A doesn't reach the level of B, put ほど after B and make the end negative: バスは電車ほど速くないです, the bus isn't as fast as the train.",
      "The thing before ほど is the one that has more. Compare より: 電車はバスより速いです, the train is faster than the bus. Both sentences describe the same facts, but ほど needs the negative.",
      "A short clause can come before ほど too: 思ったほど難しくなかった, it wasn't as difficult as I'd thought.",
    ],
    notes: [
      "それほど with a negative means \"not that much\", \"not particularly\".",
      "BほどAものはない turns into a superlative: 夏の海ほどいいものはない, there's nothing as good as the sea in summer.",
    ],
    match: { before: [any(noun, pos("名詞", "接尾"), ta, dictionaryForm)], blank: [particle("ほど", "副助詞")] },
    require: (toks) => hasNegative(toks) && !toks.some((t) => ["それほど", "なるほど", "どれほど"].includes(t.s)),
    en: /\b(as|so) .+ as\b/i,
    choices: ["だけ", "まで", "しか"],
    prefer: [196698, 224337, 159233, 10098090, 9963826, 220511, 212258, 8828978],
  },
  {
    slug: "made-ni",
    title: "〜までに",
    meaning: "by (a deadline); before",
    formation: ["Time + までに", "Verb dictionary form + までに"],
    explanation: [
      "までに sets a deadline: the action happens once, at some point before that time. 五時までに帰ります, I'll be home by five.",
      "まで without に means \"until\", and the action goes on the whole time: 五時まで働きます, I work until five. So use までに with things you finish, hand in or arrive for, and まで with things you keep doing.",
      "A verb before までに stays in the dictionary form, even when talking about the past: 友達が来るまでに部屋を片付けた, I tidied the room before my friend came.",
    ],
    notes: ["今までに and これまでに are set phrases meaning \"so far\", \"ever\"."],
    match: { before: [any(noun, pos("名詞", "接尾"), dictionaryForm)], blank: [particle("まで"), particle("に", "格助詞")] },
    require: (toks) => !toks.some((t, i) => ["今", "これ", "ここ", "それ"].includes(t.s) && toks[i + 1]?.s === "まで"),
    en: /\b(by|before)\b/i,
    choices: ["まで", "から", "ごろに"],
    prefer: [80377, 175607, 1055803, 226754, 179609, 10979945, 11264739, 10798137],
  },
  {
    slug: "aida",
    title: "〜間 / 〜間に",
    meaning: "while; during",
    formation: ["Verb ている / dictionary form / ない + 間 (に)", "Noun + の + 間 (に)", "長い + 間: for a long time"],
    explanation: [
      "間 (あいだ) is the time between a start and an end. By itself it means \"for the whole time\", so the main action or state lasts throughout: 夏休みの間、ずっと働いていました, I worked all through the summer holidays.",
      "With に it means \"at some point during that time\", so the main action happens within it and is over: 寝ている間に雨が降りました, it rained while I was asleep.",
      "The two halves can have different subjects, marked with が: 母がいない間に, while my mother was out.",
    ],
    notes: ["ながら is for one person doing two things at once: 音楽を聞きながら勉強する, study while listening to music."],
    match: [
      { before: [beforeAida], blank: [aidaNoun, particle("に")] },
      { before: [any(beforeAida, word("長い"))], blank: [aidaNoun], after: [not(particle("に"))] },
    ],
    choices: (answer) => (answer.length > 1 ? ["前に", "後に", "までに"] : ["前", "後", "まで"]),
    en: /\b(while|during)\b/i,
    prefer: [81609, 167362, 167545, 9165152, 8720976, 9953046, 155029, 224950, 192602, 10044923],
    readings: {
      81609: { 間: "あいだ" },
      167362: { 間: "あいだ" },
      167545: { 間: "あいだ" },
      9165152: { 間: "あいだ" },
      8720976: { 間: "あいだ" },
      9953046: { 間: "あいだ" },
      155029: { 間: "あいだ" },
      224950: { 間: "あいだ" },
      192602: { 間: "あいだ" },
      10044923: { 間: "あいだ" },
    },
    skip: [224100, 228766],
  },
  {
    slug: "ga-suru",
    title: "〜がする",
    meaning: "there's a (sound, smell, taste, feeling)",
    formation: ["音 / 声 / におい / 味 + がする", "めまい / 寒気 / 吐き気 / 気 + がする"],
    explanation: [
      "Japanese describes what reaches your senses with がする: 音がする, there's a sound (I hear something); いいにおいがする, something smells good; 変な味がする, it tastes strange.",
      "The sensation is the subject, so it takes が, not を. する here doesn't mean \"do\"; the sound or smell simply comes to you. In English you'd normally use \"hear\", \"smell\" or \"taste\".",
      "It also covers some feelings in the body, such as めまいがする (feel dizzy) and 寒気がする (feel a chill), and 気がする (have a feeling that …).",
    ],
    notes: ["To say that you smell or taste something on purpose, use a different verb: においをかぐ (smell), 味をみる (taste)."],
    match: [
      { before: [word("音", "声", "味", "におい", "匂い", "香り", "めまい", "寒気", "吐き気", "足音", "物音")], blank: [particle("が", "格助詞"), all(base("する"), word("し")), any(aux("ます", "ます"), ta)] },
      { before: [word("音", "声", "味", "におい", "匂い", "香り", "めまい", "寒気", "吐き気", "足音", "物音")], blank: [particle("が", "格助詞"), all(base("する"), word("し")), aux("ます", "まし"), ta] },
      { before: [word("音", "声", "味", "におい", "匂い", "香り", "めまい", "寒気", "吐き気", "足音", "物音")], blank: [particle("が", "格助詞"), all(base("する"), word("する"))] },
    ],
    choices: (answer) => {
      const end = textOf(answer).slice(1);
      return [`を${end}`, `に${end}`, `と${end}`];
    },
    prefer: [222742, 2478353, 10561172, 3554821, 163676, 11955715, 12296469, 2740725],
    readings: { 2478353: { 開く: "あく" } },
  },
  {
    slug: "o-ni-naru",
    title: "お〜になる",
    meaning: "honorific verb: someone respected does …",
    formation: ["お + verb stem + になる: 待つ → お待ちになる", "ご + する-noun + になる: ご利用になる"],
    explanation: [
      "Put お before a verb's stem and になる after it, and you raise the person who does the action: 先生がお帰りになりました, the teacher has gone home. It's used for customers, teachers and bosses, never for yourself.",
      "なる changes like any other verb: お待ちになります, お待ちになった, お待ちになりませんか. The meaning stays the same as the plain verb; only the respect is added.",
    ],
    notes: [
      "Some common verbs have their own honorific form instead: 食べる and 飲む → 召し上がる, 言う → おっしゃる, 見る → ご覧になる. お飲みになる is also used.",
      "Don't mix it up with お〜する, which lowers the speaker: お待ちになる is what the customer does, お待ちする is what you do.",
    ],
    match: [
      { before: [politeStem], blank: [particle("に"), all(verb, base("なる"))] },
      { before: [o, bareStem], blank: [particle("に"), all(verb, base("なる"))] },
    ],
    require: (toks) => !toks.some((t) => /世話|金持ち|つり|好き/.test(t.s)),
    // お待ちいたします is humble, so it can't describe the listener's action. (Plain し would fit お出かけ and お話し.)
    choices: (answer) => {
      const naru = answer[1].s;
      const [humble, suru] = answer[1].form === "基本形" ? ["いたす", "する"] : naru === "なら" ? ["いたさ", "し"] : ["いたし", "し"];
      return [humble, `に${suru}`, `が${naru}`];
    },
    prefer: [84242, 187628, 227340, 218861, 229032, 227137, 3357887, 1167623],
    skip: [3576119],
  },
  {
    slug: "o-suru",
    title: "お〜する",
    meaning: "humble verb: I do … for you",
    formation: ["お + verb stem + する: 持つ → お持ちする", "ご + する-noun + する: 案内する → ご案内する"],
    explanation: [
      "お plus a verb's stem plus する is the humble form. You use it for your own action when it's done for, or directed at, someone you respect: かばんをお持ちします, I'll carry your bag.",
      "It fits offers and polite requests well: お手伝いしましょうか, shall I help you?; お聞きしてもいいですか, may I ask you something?",
      "It only works when the other person is involved. Something you do just for yourself, such as eating dinner or going to bed, doesn't take it.",
    ],
    notes: [
      "いたす in place of する is humbler still: お持ちいたします.",
      "For an action by the listener, use お〜になる instead.",
    ],
    accept: { し: ["致[いた]し"] },
    match: [
      { before: [politeStem], blank: [all(verb, base("する"))] },
      { before: [o, bareStem], blank: [all(verb, base("する"))] },
    ],
    choices: (answer, sentence) => {
      const next = sentence[sentence.indexOf(answer[0]) + 1];
      return next && (te(next) || ta(next)) ? ["になっ", "なっ", "くださっ"] : ["になり", "なり", "くださり"];
    },
    prefer: [223321, 186996, 148952, 179914, 192709, 226562, 1076193, 224962],
  },
];
