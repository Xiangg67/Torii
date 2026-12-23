import { all, any, aux, base, END, not, particle, pos, verb, word, type Match, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, te, textOf, type GrammarSource } from "../source";

/** Kana rows used to conjugate godan verbs: 話す → 話さ, 話し, 話せ. */
const rows = ["わいうえお", "かきくけこ", "がぎぐげご", "さしすせそ", "たちつてと", "なにぬねの", "ばびぶべぼ", "まみむめも", "らりるれろ"];

interface VerbForms {
  dictionary: string;
  /** What ない follows. */
  negativeStem: string;
  /** What ます and たい follow. */
  masuStem: string;
  past: string;
  volitional: string;
  causativeStem: string;
}

function verbForms(dictionary: string, ichidan: boolean): VerbForms {
  const head = dictionary.slice(0, -1);
  if (dictionary === "する") return { dictionary, negativeStem: "し", masuStem: "し", past: "した", volitional: "しよう", causativeStem: "させ" };
  if (ichidan || dictionary === "来る")
    return { dictionary, negativeStem: head, masuStem: head, past: `${head}た`, volitional: `${head}よう`, causativeStem: `${head}させ` };
  const last = dictionary.slice(-1);
  const row = rows.find((r) => r[2] === last) ?? rows[8];
  let past = "った";
  if ("むぶぬ".includes(last)) past = "んだ";
  else if (last === "く" && dictionary !== "行く") past = "いた";
  else if (last === "ぐ") past = "いだ";
  else if (last === "す") past = "した";
  return {
    dictionary,
    negativeStem: head + row[0],
    masuStem: head + row[1],
    past: head + past,
    volitional: `${head}${row[4]}う`,
    causativeStem: `${head}${row[0]}せ`,
  };
}

/** The verb before う: 行こ, 食べよ. */
const beforeU: Pred = all(verb, (t) => t.form === "未然ウ接続");
const u = aux("う", "う");
const volitionalForms = (t: Tok) => verbForms(t.base, t.s === `${t.base.slice(0, -1)}よ`);

/** Godan verbs in the potential, which the tokeniser gives as one verb: 話せる, 行ける. */
const godanPotential = base(
  ..."話せる 読める 書ける 行ける 買える 会える 使える 乗れる 歌える 泳げる 飲める 歩ける 弾ける 帰れる 待てる 走れる 言える 作れる 休める 眠れる".split(" "),
);
const rareru = all(base("られる"), pos("動詞", "接尾"));
const rareruVerb = base("食べる", "答える", "見る", "起きる", "寝る", "来る", "出る", "着る", "覚える", "教える", "やめる", "考える", "信じる", "忘れる");
const potentialMatches: Match[] = [
  { lead: [] as Pred[], last: godanPotential },
  { lead: [rareruVerb], last: rareru },
].flatMap(({ lead, last }): Match[] => {
  const plain = all(last, (t) => t.form === "基本形");
  const other = all(last, (t) => t.form !== "基本形");
  return [
    { blank: [...lead, plain] },
    { blank: [...lead, other, aux("ない", "ない")] },
    { blank: [...lead, other, aux("ます", "ます")] },
    { blank: [...lead, other, aux("ます", "ませ"), aux("ん")], after: [not(aux("です"))] },
  ];
});

/** 話せません → 話しません, 話したくないです, 話させません: same ending, different meaning. */
function potentialChoices(answer: Tok[]): string[] {
  const ichidan = answer[1]?.base === "られる";
  const godan = () => {
    const row = rows.find((r) => r[3] === answer[0].base.slice(-2, -1)) ?? rows[8];
    return answer[0].base.slice(0, -2) + row[2];
  };
  const f = verbForms(ichidan ? answer[0].base : godan(), ichidan);
  const text = textOf(answer);
  if (text.endsWith("ません")) return [`${f.masuStem}ません`, `${f.masuStem}たくないです`, `${f.causativeStem}ません`];
  if (text.endsWith("ます")) return [`${f.masuStem}ます`, `${f.masuStem}たいです`, `${f.causativeStem}ます`];
  if (text.endsWith("ない")) return [`${f.negativeStem}ない`, `${f.masuStem}たくない`, `${f.causativeStem}ない`];
  return [f.dictionary, `${f.masuStem}たい`, `${f.causativeStem}る`];
}

/** できる with its ending → the same ending on ある, する and なる. */
const dekiruEndings: Record<string, string[]> = {
  できる: ["ことがある", "ことにする", "ことになる"],
  できた: ["ことがあった", "ことにした", "ことになった"],
  できない: ["ことがない", "ことにしない", "ことにならない"],
  できなかった: ["ことがなかった", "ことにしなかった", "ことにならなかった"],
  できます: ["ことがあります", "ことにします", "ことになります"],
  できました: ["ことがありました", "ことにしました", "ことになりました"],
  できません: ["ことがありません", "ことにしません", "ことになりません"],
};
const koto = [word("こと"), particle("が")];
const dekiru = base("できる");
const dekiruStem = all(dekiru, (t) => t.form !== "基本形");

export const points: GrammarSource[] = [
  {
    slug: "potential",
    title: "〜える / 〜られる (can)",
    meaning: "can …, be able to … (potential form)",
    formation: [
      "Godan verbs: change the final う-sound to え and add る (話す → 話せる, 行く → 行ける)",
      "Ichidan verbs: drop る and add られる (食べる → 食べられる)",
      "Irregular: する → できる, 来る → 来られる",
    ],
    explanation: [
      "The potential form says that someone is able to do something, or that circumstances allow it: 漢字が読める, (I) can read kanji. The new verb is an ichidan verb whatever it started as, so it goes 読める, 読めない, 読めます, 読めた.",
      "The thing you can do something to often takes が instead of を: 漢字が読める. を is heard too, but が is the safe choice.",
    ],
    notes: [
      "In casual speech many people drop the ら of られる: 食べれる, 見れる. It's very common, but avoid it in writing and in exams.",
      "見える (can be seen) and 聞こえる (can be heard) are separate verbs for what reaches your eyes or ears by itself. 見られる means you have the chance or ability to see something.",
    ],
    match: potentialMatches,
    en: /\b(can|can't|cannot|able|unable)\b/i,
    choices: potentialChoices,
    prefer: [4266848, 158787, 10903672, 9009296, 11953100, 1166524, 10903695, 10609120],
    // With 買います or 答えます these questions still nearly fit the English.
    skip: [202993, 221482],
  },
  {
    slug: "koto-ga-dekiru",
    title: "〜ことができる",
    meaning: "can …, be able to …",
    formation: ["Verb (dictionary form) + ことができる", "Negative: 〜ことができない"],
    explanation: [
      "こと turns the verb into a noun, and できる means \"can be done\", so 泳ぐことができる is literally \"swimming is possible\": can swim. Only できる changes for tense and politeness: できます, できない, できた.",
      "It means the same as the potential form (泳げる), but it's longer and a little more formal, so it suits writing, announcements and careful speech. In conversation the potential form is more usual.",
    ],
    notes: ["Don't use both at once: say 泳げる or 泳ぐことができる, not 泳げることができる."],
    match: [
      { before: [dictionaryForm], blank: [...koto, all(dekiru, (t) => t.form === "基本形")] },
      { before: [dictionaryForm], blank: [...koto, dekiruStem, [aux("た", "た"), aux("ない", "ない"), aux("ます", "ます")]] },
      { before: [dictionaryForm], blank: [...koto, dekiruStem, aux("ない", "なかっ"), aux("た")] },
      { before: [dictionaryForm], blank: [...koto, dekiruStem, aux("ます", "まし"), aux("た")] },
      { before: [dictionaryForm], blank: [...koto, dekiruStem, aux("ます", "ませ"), aux("ん")], after: [not(aux("です"))] },
    ],
    en: /\b(can|can't|cannot|could|couldn't|able|unable)\b/i,
    choices: (answer) => dekiruEndings[textOf(answer.slice(2))] ?? dekiruEndings["できる"],
    prefer: [101447, 11013888, 105194, 153900, 7577101, 2110045, 10328501, 10326041],
  },
  {
    slug: "volitional",
    title: "〜よう / 〜おう",
    meaning: "let's …; shall we …? (plain form of 〜ましょう)",
    formation: [
      "Godan verbs: change the final う-sound to お and add う (行く → 行こう, 話す → 話そう)",
      "Ichidan verbs: drop る and add よう (食べる → 食べよう)",
      "Irregular: する → しよう, 来る → 来よう",
    ],
    explanation: [
      "This is the plain partner of ましょう, for friends and family: もう帰ろう, let's go home now. Add か to suggest or offer something: 手伝おうか, shall I help?",
      "Said to yourself, it's a decision on the spot: もう寝よう, I'll go to bed now.",
    ],
    notes: ["The long お sound is written with う: 行こう, not 行こお."],
    match: { blank: [beforeU, u], after: [any(pos("記号"), particle("よ"), particle("か"), particle("ぜ"))] },
    en: /\blet'?s\b/i,
    choices: (answer) => {
      const f = volitionalForms(answer[0]);
      return [`${f.negativeStem}ない`, f.past, `${f.masuStem}なさい`];
    },
    prefer: [1170914, 147452, 171727, 11298144, 8593160, 198182, 119652, 11625218],
  },
  {
    slug: "you-to-omou",
    title: "〜ようと思う",
    meaning: "I'm thinking of …ing; I think I'll …",
    formation: ["Verb (volitional form) + と思う", "Verb (volitional form) + と思っている"],
    explanation: [
      "Put と思う after the volitional form to tell someone what you mean to do: 車を買おうと思う, I think I'll buy a car. It sounds softer than simply announcing the plan.",
      "と思う suits a decision you have just made. と思っている says that you've had the idea for a while: 来年留学しようと思っています, I'm thinking of studying abroad next year.",
    ],
    notes: [
      "For someone else's plan use と思っている, not と思う.",
      "車を買うと思う, with the dictionary form, is a guess: \"I think (he) will buy a car\".",
    ],
    match: { blank: [beforeU, u, particle("と")], after: [base("思う")] },
    choices: (answer) => {
      const f = volitionalForms(answer[0]);
      return [`${f.past}と`, `${f.negativeStem}ないと`, `${f.masuStem}なさいと`];
    },
    prefer: [152390, 3313203, 223391, 193297, 10868206, 222864, 10996589, 215012],
  },
  {
    slug: "tsumori",
    title: "〜つもり",
    meaning: "intend to …, plan to …",
    formation: ["Verb (dictionary form) + つもりだ", "Verb (ない-form) + つもりだ", "Verb (dictionary form) + つもりはない"],
    explanation: [
      "つもり is a noun meaning \"intention\". 日本で働くつもりです means \"I intend to work in Japan\": you've made up your mind, more firmly than with 〜ようと思う.",
      "There are two negatives. 行かないつもりだ is a plan not to go. 行くつもりはない is stronger: I have no intention of going. The past つもりだった often hints that things turned out differently.",
    ],
    notes: ["Asking someone above you 〜つもりですか can sound like a challenge. 〜予定ですか or a plain 〜ますか is safer."],
    match: { before: [any(dictionaryForm, aux("ない", "ない"))], blank: [word("つもり")] },
    en: /\b(going to|plan\w*|intend\w*)\b/i,
    choices: (answer, sentence) =>
      // こと is kept out: 勉強することです can state a plan, and 行くことはない can mean "won't go".
      sentence[sentence.indexOf(answer[0]) + 1]?.s === "は" ? ["ところ", "まま", "ほう"] : ["ため", "まま", "もの"],
    prefer: [5215, 1497082, 409470, 11476388, 157318, 160704, 158507, 8750590],
    // それは売らないもの(まま)です is also a good sentence.
    skip: [204950],
  },
  {
    slug: "yotei",
    title: "〜予定",
    meaning: "be scheduled to …, plan to …",
    formation: ["Verb (dictionary form) + 予定だ", "Noun + の + 予定だ"],
    explanation: [
      "予定 is a noun: a plan or a schedule. After a verb it says what has been arranged: 三時に着く予定です, (it's) due to arrive at three.",
      "つもり is what you have in mind; 予定 is what's on the calendar. So 予定 works for trains, meetings and other things that have no intentions of their own, where つもり can't be used.",
    ],
    notes: ["予定 also stands alone: 明日は予定がある, I have plans tomorrow."],
    match: { before: [dictionaryForm], blank: [word("予定")], after: [any(aux("です"), aux("だ"))] },
    choices: ["時間", "場所", "理由"],
    prefer: [11053932, 7577256, 1171178, 11585487, 10907946, 8608118, 11582366, 99581],
    // テニスをする時間です (time to play) comes too close to the English.
    skip: [159424],
  },
  {
    slug: "nakereba-naranai",
    title: "〜なければならない",
    meaning: "must …, have to …",
    formation: ["Verb (ない-form without い) + ければならない (行かない → 行かなければならない)", "Polite: 〜なければなりません"],
    explanation: [
      "Literally \"if (you) don't …, it won't do\", which adds up to \"must\". 薬を飲まなければならない means \"(I) have to take medicine\".",
      "It's the more formal way to say \"must\" and is common in writing, rules and duties. ならない changes for tense and politeness: なりません, ならなかった (had to).",
    ],
    notes: ["In speech なければ often shrinks to なきゃ, and the rest can disappear: もう行かなきゃ, I've got to go."],
    accept: { なければ: ["なくては", "なきゃ", "なくちゃ"] },
    match: { before: [verb], blank: [aux("ない", "なけれ"), particle("ば")], after: [base("なる"), any(aux("ない"), aux("ます"))] },
    en: /\b(must|have to|has to|had to)\b/i,
    choices: ["なくても", "ないで", "ないのに"],
    prefer: [121503, 194208, 188838, 166051, 186629, 152880, 187604, 232664],
    skip: [4865198],
  },
  {
    slug: "nakute-wa-ikenai",
    title: "〜なくてはいけない",
    meaning: "must …, have to … (also 〜ないといけない)",
    formation: ["Verb (ない-form without い) + くてはいけない (行かない → 行かなくてはいけない)", "Verb (ない-form) + といけない"],
    explanation: [
      "This says the same thing as なければならない: \"not doing it won't do\". もう寝なくてはいけない, I have to go to bed now. The いけない version is a little more personal, so it's the natural choice for everyday duties and for telling someone what they must do.",
      "行かないといけない has the same meaning and is very common in conversation. In casual speech なくては becomes なくちゃ: 行かなくちゃ, I've got to go.",
    ],
    notes: ["Compare 行ってはいけない (must not go) with 行かなくてはいけない (must go). The extra なく turns the meaning round."],
    accept: { なくては: ["なければ", "なきゃ", "なくちゃ", "ないと"] },
    match: {
      before: [verb],
      blank: [aux("ない", "なく"), te, particle("は")],
      after: [base("いける"), any(aux("ない"), aux("ます"))],
    },
    en: /\b(must|have to|has to|had to|need to|should)\b/i,
    // Not なくても: 行かなくてもいけない ("it's no good not going either") is possible.
    choices: ["ないで", "ないのに", "ないまま"],
    prefer: [1116423, 8970317, 3366790, 1057412, 193034, 228407, 1989818, 1167420],
    // 7560861 gets the reading いちほん for 一本.
    skip: [7560861, 1431784, 9441596],
  },
  {
    slug: "nakute-mo-ii",
    title: "〜なくてもいい",
    meaning: "don't have to …",
    formation: ["Verb (ない-form without い) + くてもいい (行かない → 行かなくてもいい)"],
    explanation: [
      "Literally \"even if (you) don't …, it's fine\". 急がなくてもいいよ means \"you don't have to hurry\". It's the negative partner of 〜てもいい, and it's how you say that なければならない doesn't apply.",
      "Add です to be polite. The past, なくてもよかった, says that something wasn't necessary, often after it was done anyway.",
    ],
    notes: ["Don't mix it up with 〜てはいけない. 来なくてもいい is \"you needn't come\"; 来てはいけない is \"you mustn't come\"."],
    accept: { なくてもいい: ["なくてもよい", "なくていい", "なくてもかまわない"] },
    match: { before: [verb], blank: [aux("ない", "なく"), te, particle("も"), base("いい")] },
    en: /\b(don't (have|need) to|doesn't (have|need) to|needn't|no need)\b/i,
    choices: ["なくてはいけない", "ないほうがいい", "なければならない"],
    prefer: [3023061, 173398, 10769559, 10124146, 10148282, 2104760, 9818993, 126388],
  },
  {
    slug: "hitsuyou-ga-aru",
    title: "〜必要がある",
    meaning: "need to …, it's necessary to …",
    formation: ["Verb (dictionary form) + 必要がある", "Negative: Verb (dictionary form) + 必要はない / 必要がない"],
    explanation: [
      "必要 means \"necessity\", so 急ぐ必要がある is \"there is a need to hurry\". It sounds more objective than なければならない: the situation calls for it.",
      "The negative usually takes は: 急ぐ必要はない, there's no need to hurry. That is close to 急がなくてもいい, but a bit more formal and matter-of-fact.",
    ],
    notes: ["With a noun, use 必要 as a な-adjective: お金が必要だ, (I) need money."],
    match: { before: [dictionaryForm], blank: [word("必要")], after: [any(particle("が"), particle("は")), base("ある", "ない")] },
    en: /\b(need\w*|needn't|necessary|have to|has to|must)\b/i,
    choices: ["予定", "時間", "つもり"],
    prefer: [2183394, 2040883, 9287844, 1035148, 172825, 214842, 12080167, 166136],
  },
  {
    slug: "imperative",
    title: "〜ろ / 〜え (command)",
    meaning: "do …! (plain command form)",
    formation: [
      "Godan verbs: change the final う-sound to え (行く → 行け, 飲む → 飲め)",
      "Ichidan verbs: drop る and add ろ (食べる → 食べろ)",
      "Irregular: する → しろ, 来る → 来い",
    ],
    explanation: [
      "This is a bare order: 止まれ, stop! It's rough and leaves no room for refusal, so you'll hear it from angry people, coaches, drill leaders and characters in films far more than in ordinary polite life.",
      "It isn't always rude. It's normal in emergencies (逃げろ, run!), on road signs (止まれ) and in shouts of support (頑張れ, go for it!).",
    ],
    notes: ["To ask someone to do something, use 〜てください, or 〜て with friends. Parents and teachers use 〜なさい."],
    match: { blank: [all(pos("動詞", "自立"), not(base("くれる", "なさる", "くださる", "いらっしゃる")), (t) => t.form.startsWith("命令"))], after: [END] },
    choices: ([t]) => {
      const f = verbForms(t.base, t.s === `${t.base.slice(0, -1)}ろ`);
      return [f.past, f.volitional, `${f.dictionary}な`];
    },
    prefer: [140551, 12288872, 214984, 11706890, 195365, 11058396, 10212527, 174302],
    // ちょっと待った is a set phrase that also means "wait!".
    skip: [2445827],
  },
  {
    slug: "na-prohibition",
    title: "〜な (don't!)",
    meaning: "don't …! (blunt prohibition)",
    formation: ["Verb (dictionary form) + な"],
    explanation: [
      "Add な straight to the dictionary form to forbid something: 触るな, don't touch! It's the negative partner of the plain command form and just as blunt.",
      "Between close friends, 〜なよ softens it a little: 気にするなよ, don't worry about it. For a normal request use 〜ないでください, or 〜ないで with friends.",
    ],
    notes: [
      "A drawn-out な after a plain sentence is something else: 今日は寒いな(あ) is just thinking aloud. After a verb, tone and context decide which one it is.",
    ],
    match: { before: [all(verb, (t) => t.form === "基本形")], blank: [particle("な", "終助詞")], after: [END] },
    en: /^(don't|never|do not|stop)\b/i,
    choices: ["よ", "ね", "ぞ"],
    prefer: [173931, 123036, 201804, 10616314, 10903600, 1056450, 147022, 11498272],
    // 風 gets the reading かぜ in そんな風に.
    skip: [5777113, 5777114],
  },
  {
    slug: "nasai",
    title: "〜なさい",
    meaning: "do … (firm instruction)",
    formation: ["Verb stem + なさい"],
    explanation: [
      "なさい gives an instruction from a position of authority: a parent to a child, a teacher to a class. 早く寝なさい, go to bed now. It's firm but not rough, so it's gentler than 寝ろ.",
      "It's also the standard wording in exam papers: 正しい答えを選びなさい, choose the correct answer.",
    ],
    notes: [
      "Never use it to someone above you. It assumes that you are the one in charge.",
      "There is no negative なさい form for \"don't\". Use 〜てはいけません or 〜ないで instead.",
    ],
    match: { before: [stem], blank: [word("なさい")], after: [END] },
    choices: ["ました", "ません", "たい"],
    prefer: [224507, 201944, 191277, 9696208, 201826, 214936, 220294, 150557],
  },
  {
    slug: "te-kuremasen-ka",
    title: "〜てくれませんか",
    meaning: "would you … (for me)?",
    formation: ["Verb て-form + くれませんか", "More polite: Verb て-form + いただけませんか"],
    explanation: [
      "くれる means \"give (to me)\", so 〜てくれませんか asks \"won't you give me the favour of …?\" 手伝ってくれませんか, would you help me? It's a polite request that leaves the other person more room than 〜てください.",
      "For a stranger, a customer or your boss, go one step up: 手伝っていただけませんか, could you possibly help me? With friends, 手伝ってくれない is enough.",
    ],
    notes: ["The other person does the action, for you. 〜てもいいですか is the opposite: it asks whether you may do it yourself."],
    accept: { てくれませんか: ["てもらえませんか", "てくださいませんか", "ていただけませんか"] },
    match: { before: [verb], blank: [te, base("くれる"), aux("ます", "ませ"), aux("ん"), particle("か")], after: [END] },
    en: /\b(will|would|can|could) you\b/i,
    choices: ["{te}もいいですか", "{te}あげませんか", "{te}みませんか"],
    prefer: [164809, 201796, 1413523, 150056, 188852, 224852, 6850215, 8619484],
  },
  {
    slug: "te-hoshii",
    title: "〜てほしい",
    meaning: "want someone to do …",
    formation: ["Person + に + verb て-form + ほしい", "Negative: 〜ないでほしい / 〜てほしくない"],
    explanation: [
      "〜たい is for what you want to do yourself. When you want someone else to do it, use て-form + ほしい and mark that person with に: トムに来てほしい, I want Tom to come.",
      "ほしい behaves like an い-adjective: ほしくない, ほしかった. Add です to be polite. Said straight to someone's face it's quite direct, so 〜てほしいんですが is a softer way to ask.",
    ],
    notes: ["You can also want things to happen that nobody controls. The subject then takes が: 雨が止んでほしい, I want the rain to stop."],
    accept: { てほしい: ["てもらいたい"] },
    match: { before: [verb], blank: [te, all(base("ほしい", "欲しい"), (t) => t.form === "基本形")] },
    en: /\bwants?\b/i,
    choices: ["{te}もいい", "{te}あげる", "{te}みる"],
    prefer: [1152237, 8639649, 157464, 11426971, 8618076, 10917195, 2043900, 8609914],
  },
  {
    slug: "tagaru",
    title: "〜たがる",
    meaning: "(someone else) wants to …",
    formation: ["Verb stem + たがる", "Right now: verb stem + たがっている"],
    explanation: [
      "You can't see into another person's mind, so Japanese doesn't normally state someone else's wish with a bare 〜たい. Swap い for がる and you describe how they act: 弟は外で遊びたがっている, my little brother wants to play outside.",
      "たがっている is for what someone wants at the moment. たがる alone describes a habit or a general tendency: 子どもは何でも触りたがる, children want to touch everything. It's a godan verb, so its negative is たがらない.",
    ],
    notes: [
      "The object takes を, not が: 水を飲みたがっている.",
      "Reporting the wish works too: 弟は遊びたいと言っている, my brother says he wants to play. For people you should be polite about, that is better than たがる, which can sound a bit childish.",
    ],
    match: [
      { before: [stem], blank: [aux("たい", "た"), all(base("がる"), word("がっ")), te] },
      { before: [stem], blank: [aux("たい", "た"), all(base("がる"), word("がっ")), aux("た")] },
      { before: [stem], blank: [aux("たい", "た"), all(base("がる"), word("がる"))] },
    ],
    en: /\bwant/i,
    choices: (answer) => {
      const text = textOf(answer);
      if (text.endsWith("て")) return ["たくて", "始めて", "すぎて"];
      if (text.endsWith("た")) return ["始めた", "すぎた", "終わった"];
      return ["始める", "すぎる", "終わる"];
    },
    prefer: [199847, 2129960, 9752002, 4117192, 2662459, 202510, 1199763, 2220924],
    // 何でも gets the reading なにでも.
    skip: [194628],
  },
  {
    slug: "ka-na",
    title: "〜かな",
    meaning: "I wonder …",
    formation: ["Verb or い-adjective (plain form) + かな", "Noun / な-adjective + かな (no だ)", "Verb (volitional form) + かな"],
    explanation: [
      "かな ends a question you're asking yourself, or thinking about aloud: 明日は晴れるかな, I wonder if it'll be sunny tomorrow. With a question word it's \"I wonder who / where / what …\": 誰かな, I wonder who it is.",
      "After the volitional form it shows that you're half decided: もう帰ろうかな, maybe I'll go home now.",
    ],
    notes: [
      "It's casual and used by everyone. かしら means the same but sounds feminine.",
      "A negative before かな is often a wish: 早く来ないかな, I hope they come soon.",
    ],
    accept: { かな: ["かしら"] },
    match: { blank: [particle("か"), particle("な")], after: [END] },
    en: /\bI wonder\b/i,
    choices: ["よね", "から", "けど"],
    prefer: [7422843, 10528638, 11713312, 9005265, 3103522, 12378703, 3689571, 10089326],
    skip: [8630759],
  },
  {
    slug: "darou",
    title: "〜だろう",
    meaning: "probably …; … right? (plain form of 〜でしょう)",
    formation: ["Verb or い-adjective (plain form) + だろう", "Noun / な-adjective + だろう (no だ)"],
    explanation: [
      "だろう is the plain form of でしょう and marks a guess you're fairly sure of: 明日は雨だろう, it'll probably rain tomorrow. たぶん (perhaps, probably) and きっと (surely) often come with it.",
      "With rising intonation it checks that the listener agrees: おいしいだろう？, it's good, isn't it? Used that way it sounds masculine and blunt. In writing, plain だろう is neutral.",
    ],
    notes: [
      "It attaches straight to the plain form: 来るだろう, 来ないだろう, 来ただろう.",
      "With a question word it means \"I wonder\": どこにいるんだろう, I wonder where (he) is.",
    ],
    accept: { だろう: ["でしょう"] },
    match: { before: [any(verb, pos("形容詞"), aux("ない"), aux("た"))], blank: [aux("だ", "だろ"), u], after: [END] },
    en: /\b(probably|likely|I think|I guess|I assume|will|won't|'ll)\b/i,
    choices: ["だった", "だから", "でした"],
    prefer: [203326, 6850127, 215383, 2393537, 10910930, 221975, 110750, 10619310],
  },
];
