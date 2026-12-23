import { all, any, aux, base, END, not, particle, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, te, textOf, type GrammarSource } from "../source";

const ni = particle("に");
const e = word("得", "え");
const nai: Pred = (t) => t.s === "ない" && t.base === "ない";
const nakatta: [Pred, Pred] = [word("なかっ"), ta];
const masen: [Pred, Pred] = [word("ませ"), word("ん")];

/** Wrong options in the tense and politeness of the answer. */
const inTense =
  (forms: { plain: string[]; past: string[]; polite?: string[]; nu?: string[] }) =>
  (answer: Tok[]): string[] => {
    const text = textOf(answer);
    if (text.endsWith("た")) return forms.past;
    if (text.endsWith("ぬ")) return forms.nu ?? forms.plain;
    return text.endsWith("ません") ? (forms.polite ?? forms.plain) : forms.plain;
  };

export const points: GrammarSource[] = [
  {
    slug: "ni-oujite",
    title: "〜に応じて",
    meaning: "according to; in response to",
    formation: ["Noun + に応じて", "Noun + に応じた + Noun"],
    explanation: [
      "に応じて says that something is adjusted to fit what comes before it. When the first thing changes, the second changes with it: 予算に応じて料理を選べます, you can choose dishes according to your budget. Typical nouns before it are ones that vary: 状況 (situation), 収入 (income), 年齢 (age), 必要 (need).",
      "With a request, an order or an invitation, it keeps the verb's basic meaning of \"to respond, to comply\": 依頼に応じて, in answer to a request.",
    ],
    notes: [
      "によって can also mean \"depending on\", but it only says that things differ. に応じて adds that someone or something adapts to suit.",
      "に応えて (next) is also \"in response to\", but it's about living up to hopes and demands, not matching an amount or a condition.",
    ],
    match: { blank: [ni, word("応じ"), te] },
    en: /according|depend|in answer|in response|based on|accordingly|to taste|proportion/i,
    prefer: [227149, 10136262, 10650555, 182348, 146030, 11387061, 3474643, 149783],
    choices: ["に反して", "にとって", "に比べて"],
  },
  {
    slug: "ni-kotaete",
    title: "〜に応えて",
    meaning: "in response to; living up to (hopes, requests)",
    formation: ["Noun + に応えて", "Noun + に応える / に応えられない …"],
    explanation: [
      "応える is to give people what they are hoping or asking for. に応えて joins that to an action: ファンの声に応えて、もう一度歌いました, in response to the fans' calls, she sang once more.",
      "The noun before it is usually a wish or support directed at you: 期待 (expectations), 要望 (request), ニーズ (needs), アンコール (encore). The verb is used in its other forms too: 期待に応える is to live up to expectations, and 期待に応えられない is to fail to.",
    ],
    notes: [
      "It's also written にこたえて in kana. 答える, to answer a question, sounds the same but uses a different kanji.",
      "Compare に応じて: 要求に応じる is simply to agree to a demand, while 期待に応える is to satisfy a hope.",
    ],
    match: [
      { blank: [ni, all(base("応える", "こたえる"), word("応え", "こたえ")), te] },
      { blank: [ni, all(base("応える", "こたえる"), word("応え", "こたえ"))], after: [base("られる", "ない")] },
      { blank: [ni, all(base("応える", "こたえる"), word("応える", "こたえる"))] },
    ],
    require: (toks) => !toks.some((t) => /[胸胃体]|健康/.test(t.s)),
    en: /live up|meet|encore|response|expectation|respond/i,
    prefer: [85475, 212708, 3049341, 232083, 10471580, 184383, 75993, 153969],
    choices: (answer) => {
      const rest = textOf(answer).replace(/^に(応え|こたえ)/, "");
      return ["に比べ", rest === "て" ? "に反し" : "に加え", "に備え"].map((w) => w + rest);
    },
  },
  {
    slug: "ni-sotte",
    title: "〜に沿って",
    meaning: "along; in line with",
    formation: ["Noun + に沿って", "Noun + に沿った + Noun", "Noun + に沿う"],
    explanation: [
      "The basic picture is moving or stretching along something long: a river, a road, a coast, a wall. 線路に沿って歩きました, I walked along the railway line.",
      "The same picture works for things you can follow without leaving them, such as a plan, a policy, instructions or someone's wishes: 計画に沿って進めます, we'll proceed in line with the plan.",
    ],
    notes: ["に沿う is also used as an ordinary verb. ご希望に沿う, to meet your wishes, is common in polite business Japanese."],
    match: [
      { blank: [ni, word("沿っ"), te] },
      { blank: [ni, word("沿う")] },
    ],
    prefer: [467298, 11049618, 166005, 125644, 217188, 220485, 98225, 165857],
    // 184702: wrong furigana. 3598254: poor translation.
    skip: [184702, 3598254],
    choices: (answer) => (textOf(answer) === "に沿う" ? ["に反する", "に対する", "に関する"] : ["にとって", "に対して", "に関して"]),
  },
  {
    slug: "ni-tomonatte",
    title: "〜に伴って",
    meaning: "as; along with; as a result of",
    formation: ["Noun + に伴って / に伴い", "Verb (dictionary form) + の + に伴って / に伴い", "Noun + に伴う + Noun"],
    explanation: [
      "に伴って says that one change or event brings another along with it: 人口の増加に伴って、家賃も上がりました, as the population grew, rents rose too. The first part is the cause or the main event, the second is what comes with it.",
      "It's formal, the language of news, reports and notices. に伴い is a little stiffer still, and is what you'll see on signs: 工事に伴い, due to construction work.",
    ],
    notes: [
      "Both halves are events or changes, so it doesn't mean \"together with\" a person. For that, use と一緒に.",
      "につれて also links two changes, but only gradual ones that move together. に伴って can also introduce a single event, such as a move or a closure.",
    ],
    accept: { に伴い: ["に伴[ともな]って"], にともない: ["に伴[ともな]って"] },
    match: [
      { blank: [ni, word("伴っ", "ともなっ"), te] },
      { blank: [ni, word("伴い", "ともない")], after: [not(te)] },
    ],
    prefer: [170050, 191007],
    choices: (answer) => (textOf(answer).endsWith("て") ? ["に反して", "に代わって", "に基づいて"] : ["に反し", "に代わり", "に基づき"]),
  },
  {
    slug: "ni-mukete",
    title: "〜に向けて",
    meaning: "towards; aimed at (a goal, an event, a place)",
    formation: ["Noun + に向けて", "Noun + に向けた / に向けての + Noun"],
    explanation: [
      "に向けて points an action at a target. The target is often a future event or goal that you are working towards: 試験に向けて勉強しています, I'm studying for the exam.",
      "It can also be a destination or an audience: 東京に向けて出発する, to set off for Tokyo; 若者に向けて書く, to write for young people.",
    ],
    notes: [
      "Compare ために: 試験のために gives the purpose, while 試験に向けて pictures a run-up, with effort building towards a date or goal.",
    ],
    match: { before: [not(verb)], blank: [ni, word("向け"), te] },
    en: /\b(for|toward|towards|future|to)\b/i,
    prefer: [1235873, 203025, 186504, 146136, 162073, 78104, 99582, 96418],
    // 11491253 and 74393: wrong furigana.
    skip: [11491253, 74393, 116317, 116319, 9299698],
    choices: ["に比べて", "に反して", "にとって"],
  },
  {
    slug: "zaru-wo-enai",
    title: "〜ざるを得ない",
    meaning: "cannot help but; have no choice but to",
    formation: ["Verb ない-form without ない + ざるを得ない", "Exception: する → せざるを得ない"],
    explanation: [
      "This says that circumstances leave no other option. ざる is an old negative and 得ない is \"cannot\", so it's literally \"cannot not do\": 雨がひどいので、中止せざるを得ない, the rain is so heavy that we have no choice but to cancel.",
      "The speaker usually doesn't want to do it. That reluctance is the difference from なければならない, which is just a duty or a rule.",
      "With verbs like 思う or 認める, it means that the facts force you to a conclusion: 本当だと認めざるを得ない, I have to admit that it's true.",
    ],
    notes: ["It's formal, and common in news and business. する becomes せざる, never しざる. 来る becomes 来(こ)ざる."],
    match: [
      { blank: [word("ざる"), particle("を"), e, nai] },
      { blank: [word("ざる"), particle("を"), e, ...nakatta] },
      { blank: [word("ざる"), particle("を"), e, ...masen] },
    ],
    prefer: [11317769, 149124, 12003636, 8621947, 11390681, 12010689, 165817, 173722],
    choices: inTense({
      plain: ["ずに済む", "ずにおく", "ずにいる"],
      past: ["ずに済んだ", "ずにおいた", "ずにいた"],
      polite: ["ずに済みます", "ずにおきます", "ずにいます"],
    }),
  },
  {
    slug: "zu-ni-wa-irarenai",
    title: "〜ずにはいられない",
    meaning: "can't help doing; can't stop oneself from",
    formation: ["Verb ない-form without ない + ずにはいられない", "Verb ない-form + ではいられない", "Exception: する → せずにはいられない"],
    explanation: [
      "Literally \"cannot be without doing\". A feeling or urge is so strong that you can't hold back: この曲を聞くと、踊らずにはいられない, when I hear this song, I can't help dancing.",
      "ないではいられない means the same: 踊らないではいられない. The ずに version is slightly more literary, but both are in everyday use.",
    ],
    notes: [
      "The pressure comes from inside: laughing, crying, worrying, admiring. With ざるを得ない it usually comes from outside circumstances.",
      "Used about someone else, it normally needs an ending such as ようだ or らしい, since you can't feel their urge directly. Stories in the past tense are freer about this.",
    ],
    accept: { ずにはいられない: ["ないではいられない"], ずにはいられなかった: ["ないではいられなかった"], 115953: [] },
    match: [
      { blank: [word("ず"), particle("に"), particle("は"), word("い"), word("られ"), nai] },
      { blank: [word("ず"), particle("に"), particle("は"), word("い"), word("られ"), ...nakatta] },
      { blank: [nai, particle("で"), particle("は"), word("い"), word("られ"), nai] },
      { blank: [nai, particle("で"), particle("は"), word("い"), word("られ"), ...nakatta] },
    ],
    prefer: [8603483, 10069773, 160029, 115953, 147071, 10946675, 97940, 206621],
    choices: inTense({
      plain: ["ずに済む", "ずにおく", "ずにいる"],
      past: ["ずに済んだ", "ずにおいた", "ずにいた"],
    }),
  },
  {
    slug: "kaneru",
    title: "〜かねる",
    meaning: "find it hard to; be unable to",
    formation: ["Verb ます-stem + かねる"],
    explanation: [
      "かねる says that you can't bring yourself to do something, or aren't in a position to: その案には賛成しかねます, I'm afraid I can't agree with that plan. It looks positive but means \"cannot\".",
      "In service and business Japanese it is a soft, formal refusal. お答えしかねます sounds much gentler than 答えられません, because it suggests that you would if you could.",
      "決めかねる, to be unable to decide, is a common set combination: どちらにするか決めかねている, I can't decide which to choose.",
    ],
    notes: [
      "Don't use it for a lack of skill. 泳ぎかねる can't mean \"I can't swim\"; that is 泳げない.",
      "Its negative, かねない, isn't simply the opposite. See the next point.",
    ],
    match: [
      { before: [all(verb, not(base("待つ")), (t) => t.form === "連用形")], blank: [all(base("かねる"), word("かね")), any(word("ます", "てる"), te)] },
      { before: [all(verb, not(base("待つ")), (t) => t.form === "連用形")], blank: [all(base("かねる"), word("かねる"))] },
    ],
    prefer: [13060917, 12171782, 11257770, 2298448, 9974875, 10212595, 141437, 174856],
    choices: (answer) => {
      const rest = textOf(answer).slice(2);
      return ["すぎ", "続け", "始め"].map((w) => w + rest);
    },
  },
  {
    slug: "kanenai",
    title: "〜かねない",
    meaning: "might well; is capable of (something bad)",
    formation: ["Verb ます-stem + かねない"],
    explanation: [
      "かねない warns that a bad result is quite possible: そんな運転では事故を起こしかねない, driving like that could well cause an accident.",
      "About a person, it means that they're the type who would do such a thing: 彼ならやりかねない, I wouldn't put it past him.",
    ],
    notes: [
      "Only use it for outcomes you don't want. 合格しかねない, \"might well pass\", sounds wrong unless passing would be a disaster.",
      "Watch the pair: しかねる is \"can't do\", しかねない is \"might well do\". おそれがある also warns of a danger, but it's more neutral and official.",
    ],
    match: [
      { before: [verb], blank: [all(base("かねる"), word("かね")), nai] },
      { before: [verb], blank: [all(base("かねる"), word("かね")), ...masen] },
    ],
    prefer: [11623841, 11091474, 150813, 221359, 190552, 183110, 112136, 124370],
    choices: inTense({
      plain: ["かねる", "にくい", "たくない"],
      past: ["かねた", "にくかった", "たくなかった"],
      polite: ["かねます", "にくいです", "たくありません"],
    }),
  },
  {
    slug: "uru-enai",
    title: "〜得る / 〜得ない",
    meaning: "can, is possible / cannot possibly",
    formation: ["Verb ます-stem + 得る (うる)", "Verb ます-stem + 得ない (えない)"],
    explanation: [
      "得る says that something is possible: 事故は誰にでも起こりうる, accidents can happen to anyone. The negative 得ない says that it's impossible: それはあり得ない, that can't be.",
      "It's about whether something can happen, not about personal ability, so \"I can swim\" is never 泳ぎうる. Common partners are ある, 起こる, なる and 考える.",
    ],
    notes: [
      "The dictionary form is usually read うる in this pattern, though あり得る is often ありえる in speech. The other forms always use え: ありえない, ありえます.",
      "The positive is rather formal, but ありえない is everyday Japanese for \"No way!\" or \"Unbelievable!\"",
    ],
    accept: { うる: ["える"] },
    match: [
      { before: [stem], blank: [all(verb, word("うる"))] },
      { before: [stem], blank: [all(verb, e), nai] },
    ],
    prefer: [126935, 80960, 5283, 2263563, 1528145, 174696, 4984, 205008],
    choices: (answer) => (textOf(answer) === "うる" ? ["えない", "がたい", "かねる"] : ["うる", "かねない", "やすい"]),
  },
  {
    slug: "gatai",
    title: "〜がたい",
    meaning: "difficult to (believe, accept, forgive)",
    formation: ["Verb ます-stem + がたい", "It then works like an い-adjective: がたく, がたかった"],
    explanation: [
      "がたい means that something is hard or nearly impossible to do because your mind or feelings resist it: 信じがたい話, a story that is hard to believe.",
      "It goes with a fairly small set of verbs of thinking, feeling and speaking: 信じがたい, 許しがたい, 理解しがたい, 耐えがたい, 忘れがたい, 言いがたい. It sounds formal or literary.",
    ],
    notes: [
      "にくい and づらい cover ordinary physical or practical difficulty. A pen is 書きにくい, never 書きがたい.",
      "The kanji spelling is 難い: 信じ難い.",
    ],
    match: { before: [stem], blank: [all(base("がたい"), word("がたい"))] },
    prefer: [178373, 12828052, 9857736, 11254026, 86313, 183278, 204820, 211305],
    // Wrong furigana.
    skip: [9210610],
    choices: ["やすい", "たい", "かねない"],
  },
  {
    slug: "osore-ga-aru",
    title: "〜おそれがある",
    meaning: "there's a danger that; there's a risk of",
    formation: ["Verb (plain form) + おそれがある", "Noun + の + おそれがある"],
    explanation: [
      "おそれ is \"fear\", but here it means a risk, not an emotion. The pattern gives a warning that something bad may happen: 台風が上陸するおそれがあります, there is a danger that the typhoon will make landfall.",
      "It's the standard phrase in weather reports, news, safety notices and instructions. In conversation, かもしれない is more usual.",
    ],
    notes: [
      "It's also written 恐れがある. The outcome is always something undesirable.",
      "かねない gives a similar warning, but it's a personal judgement, often critical. おそれがある sounds objective.",
    ],
    match: [
      { blank: [word("恐れ"), particle("が"), base("ある")] },
      { blank: [word("お"), word("それ"), particle("が"), base("ある")] },
    ],
    prefer: [772458, 10588107, 207758, 10175908, 179996, 10899689, 194111, 221181],
    choices: (answer) => {
      const rest = textOf(answer).replace(/^(恐れ|おそれ)/, "");
      return ["必要", "予定", "価値"].map((w) => w + rest);
    },
  },
  {
    slug: "ni-kimatte-iru",
    title: "〜に決まっている",
    meaning: "is bound to; certainly; of course",
    formation: ["Verb / い-adjective (plain form) + に決まっている", "Noun / な-adjective + に決まっている"],
    explanation: [
      "Literally \"it's decided that\". The speaker is completely sure, and thinks it's obvious: 一人では無理に決まっている, it's obviously impossible alone.",
      "It's a personal conviction, not a proven fact, and it can sound forceful, as in \"of course it is, why even ask?\" In speech it becomes に決まってる.",
    ],
    notes: [
      "に違いない is also \"must be\", but it's calmer and based on reasoning. に決まっている is blunter and more conversational.",
      "Don't add だ after a noun or な-adjective: 嘘に決まっている, it's obviously a lie.",
    ],
    accept: { に決まっている: ["に決[き]まってる"], に決まってる: ["に決[き]まっている"] },
    match: [
      { blank: [particle("に"), all(base("決まる", "きまる"), word("決まっ", "きまっ")), te, word("いる")], after: [END] },
      { blank: [particle("に"), all(base("決まる", "きまる"), word("決まっ", "きまっ")), word("てる")] },
    ],
    prefer: [228158, 10679070, 10690196, 12470821, 9755582, 11674807, 81018, 204155],
    skip: [75951, 2887196],
    choices: ["とは限らない", "わけがない", "わけではない"],
  },
  {
    slug: "to-iu-mono-da",
    title: "〜というものだ",
    meaning: "that's what … is; that is simply …",
    formation: ["Noun + というものだ", "な-adjective (without な) + というものだ", "Plain form + というものだ", "Casual: ってもんだ"],
    explanation: [
      "というものだ gives the speaker's verdict on something, presented as common sense: 一人で全部やれと言うのは無理というものだ, telling someone to do it all alone is simply unreasonable.",
      "It names what the thing really amounts to. Typical words before it are judgements such as 無理, 無駄 (pointless), 親切 (kindness) and わがまま (selfishness).",
    ],
    notes: [
      "The verdict is about how things are in general, so it normally stays in the present tense.",
      "Don't confuse it with というもの in a definition or a summary, such as 彼の案は駅を建て直すというものだ, his plan is to rebuild the station. There, というもの only spells out the content.",
    ],
    accept: { というもの: ["ってもん"], ってもん: ["というもの"] },
    match: [
      { blank: [word("という"), word("もの", "もん")], after: [word("だ", "だろ", "でしょ")] },
      { blank: [word("って"), word("もの", "もん")], after: [word("だ", "だろ", "でしょ")] },
    ],
    prefer: [205505, 94763, 233951, 195635, 213973, 3597519, 10565768, 76304],
    // 11307501: wrong furigana. The rest define or summarise something.
    skip: [11307501, 219011, 94132, 117437, 143058, 218709, 218856, 218857, 10492583],
    choices: ["のせい", "のおかげ", "のため"],
  },
  {
    slug: "to-iu-mono-dewa-nai",
    title: "〜というものではない",
    meaning: "it's not (always) that; it doesn't follow that",
    formation: ["Plain form + というものではない", "Often: …ば / …たらいい + というものではない", "Casual: ってもんじゃない"],
    explanation: [
      "This rejects an idea that is too simple: 高ければいいというものではない, something isn't good just because it's expensive. The speaker is saying that there's more to it than that.",
      "The most common shape by far is …ばいいというものではない, \"it's not enough just to …\". Words such as ただ (just) and 誰にでも (for anyone) often appear earlier in the sentence.",
    ],
    notes: [
      "というものでもない is a softer version with the same meaning.",
      "わけではない denies a conclusion in one particular case. というものではない denies it as a general principle.",
    ],
    accept: { というものではない: ["というものじゃない", "ってもんじゃない"], ってもんじゃない: ["というものじゃない", "というものではない"] },
    match: [
      { blank: [word("という"), word("もの"), word("で"), particle("は"), nai] },
      { blank: [word("という", "って"), word("もんじゃ"), nai] },
      { blank: [word("という", "って"), word("もの", "もん"), word("じゃ"), nai] },
    ],
    prefer: [10628687, 5308, 4875, 220099, 10989331],
    skip: [107860, 114366],
    readings: { 10989331: { 味: "あじ" } },
    choices: ["に決まっている", "に違いない", "というわけだ"],
  },
  {
    slug: "ni-hoka-naranai",
    title: "〜にほかならない",
    meaning: "is nothing but; is none other than",
    formation: ["Noun + にほかならない", "…から + にほかならない (it is precisely because …)"],
    explanation: [
      "Literally \"it does not become anything other than\". It insists that something is exactly this and nothing else: 成功は努力の結果にほかならない, success is nothing other than the result of hard work.",
      "After から it stresses the one true reason: 厳しく言うのは、心配しているからにほかならない, I speak strictly precisely because I'm worried.",
    ],
    notes: [
      "It's formal, and found mostly in essays, speeches and criticism. You may also see it written に他ならない or に外ならない, and the older ending ならぬ for ならない.",
      "に過ぎない also translates as \"nothing but\", but it plays the thing down (\"only, merely\"). にほかならない stresses that this is what it truly is.",
    ],
    match: [
      { blank: [particle("に"), word("ほかなら"), nai] },
      { blank: [particle("に"), word("ほかなら"), ...nakatta] },
      { blank: [particle("に"), word("ほかなら"), word("ぬ")] },
      { blank: [particle("に"), word("他", "外"), word("なら"), nai] },
      { blank: [particle("に"), word("他", "外"), word("なら"), ...nakatta] },
    ],
    prefer: [117580, 208217, 143420, 204417, 143421, 170766],
    readings: { 208217: { 他: "ほか" }, 204417: { 他: "ほか" }, 143421: { 外: "ほか" } },
    choices: inTense({
      nu: ["とは限らぬ", "とは言えぬ", "のはずがない"],
      plain: ["とは限らない", "とは言えない", "のはずがない"],
      past: ["とは限らなかった", "とは言えなかった", "のはずがなかった"],
    }),
  },
  {
    slug: "nai-koto-wa-nai",
    title: "〜ないことはない",
    meaning: "it's not that … not; it is possible, but …",
    formation: ["Verb ない-form + ことはない / こともない", "い-adjective く + ないことはない", "Noun / な-adjective + でないことはない"],
    explanation: [
      "Two negatives make a cautious positive. 食べられないことはない means that you could eat it, though perhaps you'd rather not. It often leads on to a \"but\": 行けないことはないが、遠い, I could go, but it's far.",
      "ないこともない is even more hesitant, like \"I suppose I could\" or \"it's not entirely impossible\".",
    ],
    notes: [
      "It can also flatly deny a \"not\". どんなに年をとっても学べないことはない insists that nobody is too old to learn.",
      "Without the first ない it's a different pattern: 行くことはない means \"there's no need to go\".",
    ],
    accept: { ないことはない: ["ないこともない"], ないこともない: ["ないことはない"] },
    match: { blank: [nai, word("こと", "事"), word("は", "も"), nai] },
    prefer: [8978581, 199501, 1130417, 199499],
    choices: ["ないに違いない", "ないはずだ", "ないままだ"],
  },
  {
    slug: "nai-koto-niwa",
    title: "〜ないことには",
    meaning: "unless; if not … first",
    formation: ["Verb ない-form + ことには, negative result", "い-adjective く + ないことには", "Noun / な-adjective + でないことには"],
    explanation: [
      "This sets a condition that must be met before anything else can happen: 会ってみないことには、どんな人か分からない, unless I meet him, I can't tell what he's like.",
      "The second half is always negative or says that things won't work: 分からない, 始まらない, できない. The message is \"this has to come first\". Sometimes the second half is left out because it's obvious.",
    ],
    notes: [
      "なければ can replace it, but it's a neutral \"if not\". ないことには adds that there's no way round it.",
      "Don't follow it with a request, an order or an invitation.",
    ],
    match: { blank: [nai, word("こと", "事"), particle("に"), particle("は")] },
    // 149935: a lookalike. 11491061: the translation says something else.
    skip: [149935, 11491061],
    prefer: [9938029, 3626293, 10899477, 226973, 10655727],
    choices: ["ないどころか", "ないくせに", "ないように"],
  },
  {
    slug: "mono-ka",
    title: "〜ものか",
    meaning: "absolutely not; no way will I …",
    formation: ["Verb (dictionary form) + ものか / もんか", "い-adjective + ものか", "Noun / な-adjective + な + ものか"],
    explanation: [
      "It has the shape of a question, but it's a strong denial: 負けるものか, there's no way I'll lose! With the speaker's own action it's a firm refusal, and with anything else it means \"that can't be so\".",
      "It's emotional spoken language, said with a falling tone. もんか is the more casual form. 二度と (never again) and なんか (the likes of) often come with it: あんな店、二度と行くものか, I'm never going to that shop again.",
    ],
    notes: [
      "ものか is blunt and often sounds masculine. ものですか and もんですか are politer versions of the same denial.",
      "Not every ものか is this pattern. In どんなものか, \"what kind of thing it is\", もの is simply \"thing\".",
    ],
    accept: { ものか: ["もんか"] },
    match: { before: [any(all(dictionaryForm, not(word("だ", "ない"))), aux("だ", "な"))], blank: [word("もの"), particle("か")], after: [END] },
    en: /\b(never|not|won't|don't|can't|aren't|no way|who|how could)\b/i,
    // Only ものか, not もんか: nothing in the English tells them apart.
    prefer: [11317163, 5185695, 123018, 217464, 203486, 95714],
    // Insulting, fixed idioms, or "thing".
    skip: [230894, 123539, 391898, 5071464, 117104, 120772, 77693],
    choices: ["つもりだ", "はずだ", "ところだ"],
  },
  {
    slug: "mai",
    title: "〜まい",
    meaning: "will not; probably not",
    formation: [
      "Group 1 verb (dictionary form) + まい: 行くまい",
      "Group 2 verb (ます-stem or dictionary form) + まい: 食べまい, 食べるまい",
      "する → するまい / すまい, 来る → 来るまい / 来(こ)まい",
    ],
    explanation: [
      "まい is a written, old-fashioned negative with two uses. About your own action, it's a firm decision not to: もう何も言うまい, I'll say nothing more. This is the negative counterpart of 行こう or 食べよう.",
      "About anything else, it's a guess that something isn't so, like ないだろう: 彼は知るまい, he probably doesn't know.",
      "〜まいとする means \"to try not to\": 泣くまいとした, she tried not to cry.",
    ],
    notes: [
      "In conversation, use ないつもりだ for a decision and ないだろう for a guess. まい survives mainly in writing, speeches and set phrases.",
      "Pairs such as 行こうが行くまいが mean \"whether you go or not\".",
    ],
    match: { before: [(t) => (t.pos === "動詞" || t.pos === "助動詞") && t.form === "基本形"], blank: [aux("まい", "まい")], after: [not(word("し", "が"))] },
    require: (toks) => !toks.some((t, i) => t.base === "う" && ["と", "が", "か"].includes(toks[i + 1]?.s ?? "")),
    prefer: [75711, 205242, 86233, 3465873, 186651, 90194, 173376, 101530],
    choices: ["だろう", "べきだ", "らしい"],
  },
  {
    slug: "you-dewa-nai-ka",
    title: "〜ようではないか",
    meaning: "let's …!; why don't we …?",
    formation: ["Verb volitional form (〜よう / 〜おう) + ではないか", "Casual: 〜じゃないか", "Polite: 〜ではありませんか"],
    explanation: [
      "Added to the volitional form, ではないか turns \"let's\" into a rousing call to join in: みんなで力を合わせようではないか, let us all join forces!",
      "It's stronger than plain 〜よう, and is at home in speeches and appeals to a group. 〜じゃないか is the spoken version, mostly heard from men and from people in charge.",
    ],
    notes: [
      "It must follow a volitional form. After a plain form, じゃないか is something else, a surprised or scolding \"isn't it!\": もう十時じゃないか, it's already ten o'clock!",
      "Because it urges people along, it can sound pushy to a superior. 〜ませんか is the safe invitation.",
    ],
    // Only ではないか, not じゃないか: nothing in the English tells them apart.
    match: { before: [any(aux("う"), word("よう"))], blank: [word("で"), particle("は"), nai, particle("か")] },
    prefer: [213174, 203720, 171131, 219152, 194151],
    readings: { 194151: { 罰: "ばつ" } },
    choices: ["とした", "としない", "とは思わない"],
  },
];
