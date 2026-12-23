import { all, any, aux, base, not, particle, pos, verb, word, type Match, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { ta, te, textOf, type GrammarSource } from "../source";

/** A helper verb's forms: dictionary, before た/て, before ます/たい, before う. */
const helperForms = {
  あげる: ["あげる", "あげ", "あげ", "あげよ"],
  くれる: ["くれる", "くれ", "くれ", "くれよ"],
  もらう: ["もらう", "もらっ", "もらい", "もらお"],
  さしあげる: ["さしあげる", "さしあげ", "さしあげ", "さしあげよ"],
  いただく: ["いただく", "いただい", "いただき", "いただこ"],
  やる: ["やる", "やっ", "やり", "やろ"],
  みる: ["みる", "み", "み", "みよ"],
  おく: ["おく", "おい", "おき", "おこ"],
  しまう: ["しまう", "しまっ", "しまい", "しまお"],
  ある: ["ある", "あっ", "あり", "あろ"],
  いく: ["いく", "いっ", "いき", "いこ"],
  くる: ["くる", "き", "き", "こよ"],
} as const;
type Helper = keyof typeof helperForms;

/** Every ending a helper verb is blanked out with, so that the blank is a whole form. */
function helperMatches(helper: Pred, before: Pred[], withTe: boolean): Match[] {
  const lead: Pred[] = withTe ? [te] : [];
  const stemmed = all(helper, (t) => t.form.startsWith("連用"));
  return [
    { before, blank: [...lead, all(helper, (t) => t.form === "基本形")] },
    { before, blank: [...lead, stemmed, ta] },
    { before, blank: [...lead, stemmed, te] },
    { before, blank: [...lead, stemmed, aux("ます", "まし"), ta] },
    { before, blank: [...lead, stemmed, aux("ます", "ます")] },
    { before, blank: [...lead, stemmed, aux("たい", "たい")] },
    { before, blank: [...lead, all(helper, (t) => t.form === "未然ウ接続"), aux("う", "う")] },
  ];
}

/** The same ending on other helper verbs: てくれました → てあげました, てもらいました. */
function otherHelpers(...helpers: Helper[]) {
  return (answer: Tok[]) => {
    const lead = te(answer[0]) ? 1 : 0;
    const tail = textOf(answer.slice(lead + 1));
    const form = tail === "" ? 0 : tail === "た" || tail === "て" ? 1 : tail === "う" ? 3 : 2;
    return helpers.map((h) => textOf(answer.slice(0, lead)) + helperForms[h][form] + tail);
  };
}

const independent = (b: string) => all(pos("動詞", "自立"), base(b));

export const points: GrammarSource[] = [
  {
    slug: "ageru",
    title: "あげる",
    meaning: "give (to someone else)",
    formation: ["Giver + は + Receiver + に + Thing + を + あげる"],
    explanation: [
      "あげる is giving that moves away from you: you give to someone else, or one person gives to another. 友達に本をあげました means \"I gave a book to a friend\". The receiver takes に.",
      "Japanese has two verbs for \"give\", and the choice depends on who receives. When someone gives something to you, or to a person on your side such as your family, you can't use あげる. You need くれる. A gift from you is always あげる, even inside the family: 妹に本をあげた, I gave my little sister a book.",
    ],
    notes: ["To someone you should show respect to, such as a customer, the humble さしあげる is used. For giving water to plants or food to pets, やる is common too."],
    match: helperMatches(independent("あげる"), [any(particle("に"), particle("を"), particle("は"))], false),
    en: /\bI (gave|give)|I'll give|I will give/,
    choices: otherHelpers("くれる", "もらう", "いただく"),
    prefer: [10899794, 152773, 9143057, 119074, 10993609, 10043553, 8667840, 10901512],
  },
  {
    slug: "kureru",
    title: "くれる",
    meaning: "give (to me/us)",
    formation: ["Giver + は/が + (私に) + Thing + を + くれる"],
    explanation: [
      "くれる is giving that comes towards you: someone gives something to you or to someone on your side. 友達が本をくれました means \"a friend gave me a book\". The giver is the subject, marked with は or が.",
      "Because くれる already points at you, 私に is often left out. You never use it for something you give: \"I gave her a book\" is あげた, not くれた.",
    ],
    notes: ["The respectful version is くださる, the verb behind ください."],
    match: helperMatches(independent("くれる"), [particle("を")], false),
    en: /\b(gave|gives?|given)\b.*\b(me|us)\b/i,
    choices: otherHelpers("あげる", "もらう", "さしあげる"),
    prefer: [199920, 106131, 147919, 2520545, 176590, 8937887, 164240, 106148],
  },
  {
    slug: "morau",
    title: "もらう",
    meaning: "receive",
    formation: ["Receiver + は + Giver + に/から + Thing + を + もらう"],
    explanation: [
      "もらう means \"get\" or \"receive\". The receiver is the subject, and the giver takes に or から: 母に時計をもらいました, I got a watch from my mother.",
      "The same event can be told with くれる, but the subject changes. 母が時計をくれました starts from the giver, while 母に時計をもらいました starts from you.",
    ],
    notes: [
      "When the giver is a company, school or other organisation, use から rather than に.",
      "The humble version is いただく, used when you receive something from someone you show respect to.",
    ],
    match: helperMatches(independent("もらう"), [particle("を")], false),
    en: /\b(got|gets?|received?)\b/i,
    choices: otherHelpers("くれる", "あげる", "さしあげる"),
    prefer: [10900049, 95543, 10993612, 227733, 9779358, 156006, 87502, 192139],
  },
  {
    slug: "te-ageru",
    title: "〜てあげる",
    meaning: "do … for someone",
    formation: ["Verb て-form + あげる", "Person + に + Thing + を + Verb て-form + あげる"],
    explanation: [
      "Add あげる to a て-form and you \"give\" an action instead of a thing: you do something for another person's benefit. 妹に本を読んであげました means \"I read a book to my little sister\".",
      "As with あげる itself, the favour goes away from you. When someone does something for you, use てくれる. The other person takes whatever particle the main verb needs, so it is 弟を手伝ってあげた (I helped my little brother), with を, because 手伝う takes を.",
    ],
    notes: ["It says openly that you are doing a favour, so it can sound pushy to a teacher, a boss or a customer. To offer help politely, say 手伝いましょうか rather than 手伝ってあげましょうか."],
    match: helperMatches(base("あげる"), [verb], true),
    en: /\bI\b|\bI'll\b/,
    choices: otherHelpers("くれる", "もらう", "いただく"),
    prefer: [153385, 10899787, 11490234, 10530958, 10465222, 1034907, 10899781, 1233763],
  },
  {
    slug: "te-kureru",
    title: "〜てくれる",
    meaning: "(someone) does … for me",
    formation: ["Person + が/は + Verb て-form + くれる"],
    explanation: [
      "てくれる says that someone does something for you, or for someone on your side, and that you are glad of it. 友達が手伝ってくれました means \"a friend helped me\". The person who does the action is the subject.",
      "English often says only \"she made tea\", but Japanese normally marks the favour. Without くれる, 友達が手伝いました sounds as if it had nothing to do with you.",
    ],
    notes: ["As a question it is a casual request: 手伝ってくれる？, will you help me? てくれない？ is a little softer."],
    match: helperMatches(base("くれる"), [verb], true),
    en: /\b(me|us|my)\b/i,
    choices: otherHelpers("あげる", "もらう", "いただく"),
    prefer: [2654899, 10798056, 84483, 2110030, 89572, 8576366, 12593147, 84478],
  },
  {
    slug: "te-morau",
    title: "〜てもらう",
    meaning: "have someone do … (for me)",
    formation: ["Person + に + Verb て-form + もらう"],
    explanation: [
      "てもらう means that you get someone to do something for you, or receive the benefit of it. You are the subject, and the person who does the action takes に: 兄に写真を撮ってもらいました, I had my brother take a photo.",
      "Compare 兄が写真を撮ってくれました. The event is the same, but てくれる starts from the helper, and てもらう starts from you. てもらう often suggests that you asked.",
    ],
    notes: ["てもらいたい means \"I want (someone) to do …\", and the potential もらえる makes a request: 見てもらえますか, could you look at it for me?"],
    match: helperMatches(base("もらう"), [verb], true),
    require: (toks) => toks.some((t) => t.s === "に"),
    choices: otherHelpers("くれる", "あげる", "やる"),
    prefer: [157384, 10982438, 155316, 9076386, 79311, 12135645, 227939, 160576],
  },
  {
    slug: "te-miru",
    title: "〜てみる",
    meaning: "try doing",
    formation: ["Verb て-form + みる"],
    explanation: [
      "てみる means doing something to find out what it's like or what happens: このお茶を飲んでみてください, please try this tea. みる comes from 見る (to see), so think of \"do it and see\". It is usually written in kana here.",
      "The action does take place. For trying to do something you may not manage, Japanese uses the volitional + とする instead: 開けようとした means \"I tried to open it\", with no promise that it opened.",
    ],
    notes: ["てみたい is a common way to say what you'd like to experience: 京都に行ってみたい, I'd like to go to Kyoto (and see what it's like)."],
    match: helperMatches(all(base("みる", "見る"), word("みる", "み", "みよ")), [verb], true),
    en: /\b(try|tried|trying)\b/i,
    choices: otherHelpers("おく", "しまう", "くる"),
    prefer: [1139005, 198541, 11048055, 10099953, 8056963, 9477720, 11753106, 228038],
  },
  {
    slug: "te-oku",
    title: "〜ておく",
    meaning: "do in advance; leave as is",
    formation: ["Verb て-form + おく"],
    explanation: [
      "ておく means doing something now because it will be useful later: ビールを買っておきました, I bought beer (for the party, so that it's ready).",
      "It can also mean leaving something in a state on purpose: 窓を開けておいてください, please leave the window open. Both uses share one idea: you act, then let the result stay.",
    ],
    notes: ["In speech ておく shortens to とく: 買っとく, 開けといて. でおく becomes どく: 読んどいて."],
    accept: { ておいた: ["といた"], ておいて: ["といて"], ておきました: ["ときました"] },
    match: helperMatches(base("おく"), [verb], true),
    choices: otherHelpers("くれる", "もらう", "いただく"),
    prefer: [10722290, 8002481, 201808, 150242, 2040993, 9180386, 205330, 223943],
  },
  {
    slug: "te-shimau",
    title: "〜てしまう",
    meaning: "completely; regretfully",
    formation: ["Verb て-form + しまう"],
    explanation: [
      "てしまう most often adds the feeling that something happened that you didn't want or didn't mean to do, and it can't be undone: 財布を忘れてしまいました, I (unfortunately) left my wallet behind.",
      "It can also simply stress that an action is finished completely: 宿題を全部してしまった, I got all the homework done. Context tells you whether there is regret or relief.",
    ],
    notes: ["In casual speech てしまう becomes ちゃう and でしまう becomes じゃう: 忘れちゃった, 飲んじゃった."],
    accept: { てしまった: ["ちゃった"], てしまいました: ["ちゃいました"] },
    match: helperMatches(base("しまう"), [verb], true),
    choices: otherHelpers("みる", "ある", "もらう"),
    prefer: [1167604, 148892, 198118, 159122, 224024, 13089118, 12662602, 182681],
  },
  {
    slug: "te-aru",
    title: "〜てある",
    meaning: "has been done (and is left so)",
    formation: ["Thing + が/は + Transitive verb て-form + ある"],
    explanation: [
      "てある describes a state that exists because someone did something on purpose: 壁に地図が貼ってあります, there is a map on the wall (someone put it up). Who did it doesn't matter.",
      "The verb is a transitive one, an action someone does to a thing, but the thing usually takes が instead of を.",
      "Compare 窓が開いています and 窓が開けてあります. Both windows are open, but the second says that someone opened it for a reason.",
    ],
    notes: ["ておく looks at the action of preparing, and てある at the result: 買っておいた, I bought it in advance; 買ってある, it's been bought and is there."],
    match: helperMatches(all(base("ある"), pos("動詞")), [verb], true),
    en: /\b(written|parked|told|there's|there was|stack|on)\b/i,
    choices: otherHelpers("みる", "おく", "しまう"),
    prefer: [2974695, 9041957, 10286281, 11490938, 163436, 8504235, 11571574, 205657],
    skip: [221506],
  },
  {
    slug: "te-iku",
    title: "〜ていく",
    meaning: "go on …ing; do and go",
    formation: ["Verb て-form + いく"],
    explanation: [
      "With movement, ていく shows that the action heads away from where the speaker is, or that you do something and then go: 傘を持っていく, take an umbrella (literally \"hold and go\").",
      "With change, it shows something continuing from a point in time onwards: 町は変わっていくでしょう, the town will go on changing. In stories the starting point can be in the past: 音が消えていった, the sound faded away.",
    ],
    notes: ["ていく and てくる are a pair. ていく goes away from here or on from now; てくる comes towards here or up to now."],
    match: helperMatches(any(base("いく"), base("行く")), [verb], true),
    choices: otherHelpers("みる", "ある", "もらう"),
    prefer: [171619, 125114, 125782, 9776832, 2051599, 196172, 10983063, 10999785],
  },
  {
    slug: "te-kuru",
    title: "〜てくる",
    meaning: "come to …; do and come back",
    formation: ["Verb て-form + くる"],
    explanation: [
      "With movement, てくる points towards the speaker: 走ってきた, came running. It also covers going somewhere, doing something and returning, which English often leaves unsaid: パンを買ってきます, I'll go and buy some bread (and come back).",
      "With change, it shows something building up until now, or just starting: 寒くなってきました, it has been getting colder; 雨が降ってきた, it has started to rain.",
    ],
    notes: ["行ってきます, said when leaving home, is this pattern: \"I'll go and come back\"."],
    match: helperMatches(any(base("くる"), base("来る")), [verb], true),
    choices: otherHelpers("いく", "もらう", "ある"),
    prefer: [2130906, 10841235, 3335510, 182558, 10493298, 9203423, 11859313, 8623570],
  },
  {
    slug: "te-ita",
    title: "〜ていた",
    meaning: "was …ing; had …",
    formation: ["Verb て-form + いた", "Verb て-form + いました (polite)"],
    explanation: [
      "ていた is the past of ている. It describes something in progress at a past moment: 電話が鳴ったとき、本を読んでいました, I was reading a book when the phone rang.",
      "It also covers past habits and states that lasted for some time: 大阪に住んでいた, I used to live in Osaka.",
      "With verbs of change, it means the change had already taken place: 駅に着いたとき、電車はもう出ていた, when I got to the station, the train had already left.",
    ],
    notes: ["In speech the い often drops out: 読んでた, 住んでた."],
    accept: { ていました: ["てました"], ていた: ["てた"], でいた: ["でた"] },
    match: [
      { before: [verb], blank: [te, all(base("いる"), word("い")), ta] },
      { before: [verb], blank: [te, all(base("いる"), word("い")), aux("ます", "まし"), ta] },
    ],
    en: /\b(was|were|had|used to)\b/i,
    choices: (answer) => (textOf(answer).endsWith("ました") ? ["{te}います", "{te}みました", "{te}おきました"] : ["{te}いる", "{te}みた", "{te}おいた"]),
    prefer: [124739, 160363, 2278928, 160074, 196206, 1166614, 88306, 232621],
  },
  {
    slug: "nai-de",
    title: "〜ないで",
    meaning: "without doing",
    formation: ["Verb ない-form + で (食べない → 食べないで)"],
    explanation: [
      "ないで joins two verbs and says how the second is done: without doing the first. 朝ご飯を食べないで学校に行きました means \"I went to school without eating breakfast\".",
      "It can also mean \"instead of\": バスに乗らないで歩きました, I walked instead of taking the bus.",
    ],
    notes: [
      "Don't mix it up with なくて, which usually gives a reason: 食べられなくて困った, I was in trouble because I couldn't eat.",
      "At the end of a sentence ないで is a casual request not to do something, short for ないでください: 見ないで, don't look.",
    ],
    accept: { 10903743: ["ずに"], 169663: ["ずに"], 201955: ["ずに"], 156789: ["ずに"], 125439: ["ずに"] },
    match: { before: [verb], blank: [aux("ない", "ない"), te], after: [not(any(base("くださる", "下さる", "ほしい", "いる", "おく", "くれる", "もらう", "いただく"), pos("助詞"), pos("記号", "句点"), word("？", "！", "?", "!")))] },
    en: /\b(without|instead)\b/i,
    choices: ["なければ", "ないと", "なくては"],
    prefer: [10903743, 11360281, 169663, 201955, 1050453, 156789, 125439, 184727],
  },
  {
    slug: "zu-ni",
    title: "〜ずに",
    meaning: "without doing (written)",
    formation: ["Verb ない-form without ない + ずに (食べない → 食べずに)", "する → せずに"],
    explanation: [
      "ずに means the same as ないで in the sense of \"without doing\": 何も言わずに帰った, (he) went home without saying anything. It is more formal and is very common in writing, though you'll hear it in speech too.",
      "Build it from the ない-form by swapping ない for ずに. する is the exception: it becomes せずに, not しずに.",
    ],
    notes: ["忘れずに (without forgetting) is an everyday phrase for \"be sure to\". Unlike ないで, ずに can't end a sentence as a request."],
    accept: { ずに: ["ないで"], せずに: ["しないで"] },
    match: [
      { before: [all(verb, not(base("する")))], blank: [aux("ぬ", "ず"), particle("に")], after: [not(any(particle("は"), word("い", "いら", "いられ", "いられる", "すん")))] },
      { blank: [all(base("する"), word("せ")), aux("ぬ", "ず"), particle("に")], after: [not(particle("は"))] },
    ],
    choices: (answer) => (answer[0].s === "せ" ? ["しなければ", "しないと", "しなくては"] : ["なければ", "ないと", "なくては"]),
    prefer: [11918711, 8651309, 9124395, 113631, 82588, 2982999, 9020739, 9972161],
  },
  {
    slug: "nakute",
    title: "〜なくて",
    meaning: "not … and so (reason)",
    formation: ["Verb ない-form without い + くて (分からない → 分からなくて)", "い-adjective without い + くなくて", "Noun / な-adjective + じゃなくて"],
    explanation: [
      "なくて is the て-form of ない. It gives something that isn't so, or didn't happen, as the reason for what follows: 時間がなくて行けませんでした, I didn't have time, so I couldn't go.",
      "What follows is usually a feeling or a result you don't control, such as 困る (be in trouble), よかった (I'm glad) or a potential verb in the negative. For a request or a decision, use ないから or ないので instead.",
    ],
    notes: [
      "After a noun, じゃなくて often corrects something: 今日じゃなくて明日です, it's not today but tomorrow.",
      "なくて gives a cause, ないで says \"without doing\".",
    ],
    match: {
      before: [any(verb, particle("が"))],
      blank: [all(base("ない"), word("なく")), te],
      after: [not(any(particle("は"), particle("も"), word("いい", "すむ", "済む", "なら")))],
    },
    choices: ["なくても", "ないのに", "ないように"],
    prefer: [11953083, 11453667, 11984017, 9162485, 8764442, 95175, 161259, 171272],
    skip: [1590498],
  },
  {
    slug: "mama",
    title: "〜まま",
    meaning: "as it is, leaving unchanged",
    formation: ["Verb た-form + まま", "Verb ない-form + まま", "Noun + の + まま", "い-adjective + まま / な-adjective + な + まま"],
    explanation: [
      "まま says that a state stays as it is, often while something else happens: 電気をつけたまま寝た, I slept with the light on. Frequently the point is that you'd expect the state to have changed first.",
      "With だ or です it means the state continues: 窓は開いたままです, the window is still open. With にする you leave something that way: 開けたままにする, leave it open.",
    ],
    notes: ["このまま and そのまま (like this, like that, as it is) are everyday words: そのままでいいです, it's fine as it is."],
    match: { before: [any(ta, particle("の"), aux("ない", "ない"))], blank: [all(pos("名詞"), word("まま"))] },
    choices: ["から", "ほど", "ばかり"],
    prefer: [11216031, 11110405, 198251, 173942, 1100785, 201809, 212583, 217504],
  },
  {
    slug: "ta-bakari",
    title: "〜たばかり",
    meaning: "have just done",
    formation: ["Verb た-form + ばかり + だ/です", "Verb た-form + ばかり + の + Noun"],
    explanation: [
      "たばかり means that something happened only a short time ago: 昼ご飯を食べたばかりです, I've just had lunch. It works like a noun, so it takes です, and の before another noun: 買ったばかりの車, a car I've just bought.",
      "The time doesn't have to be short by the clock. It only has to feel recent to the speaker: 去年結婚したばかりです, we only got married last year.",
    ],
    notes: ["たところ also means \"have just done\", but it is for the moment right after the action, so it doesn't fit with 去年."],
    accept: { たばかり: ["たばっかり"], だばかり: ["だばっかり"] },
    match: { before: [any(verb, pos("助動詞"))], blank: [any(ta, aux("だ", "だ")), particle("ばかり")] },
    en: /\b(just|only)\b/i,
    choices: (answer) => ["まま", "つもり", "ほど"].map((c) => answer[0].s + c),
    prefer: [12047430, 7930647, 9722237, 1233409, 11065667, 182256, 9938017, 11935680],
  },
];
