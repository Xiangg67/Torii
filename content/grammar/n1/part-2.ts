import { all, any, base, END, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, te, textOf, type GrammarSource } from "../source";

const wo = particle("を", "格助詞");
const ni = particle("に");
const wa = particle("は", "係助詞");
const adjective: Pred = (t) => t.pos === "形容詞";

/** IPADIC keeps 生まれながら and 昔ながら as one word, but splits 涙 + ながら: keep whatever comes before ながら in the options. */
const nagaraOptions = (answer: Tok[]) => {
  const text = textOf(answer);
  const head = text.slice(0, text.indexOf("ながら"));
  return ["ばかり", "しだい", "がてら"].map((s) => head + s + text.at(-1));
};

export const points: GrammarSource[] = [
  {
    slug: "wo-mono-tomo-sezu",
    title: "〜をものともせず",
    meaning: "undaunted by, in defiance of",
    formation: ["Noun + をものともせず(に)"],
    explanation: [
      "をものともせず says that someone faces a difficulty as if it were nothing and carries on. The noun is the obstacle: danger, cold, an injury, criticism. 嵐をものともせず、船は港を出た means \"undaunted by the storm, the ship left port\".",
      "It praises someone's courage or strength, so you use it about other people and not about yourself. What follows is a bold action that really happened, not a request or a plan.",
    ],
    notes: [
      "〜にもかかわらず (despite) only states a contrast. 〜をものともせず adds admiration for the person who pushed on.",
      "With or without the final に, the meaning is the same. The phrase belongs mostly to writing and news reports.",
    ],
    match: { before: [pos("名詞")], blank: [wo, word("もの"), word("と"), word("も"), word("せ"), word("ず")] },
    // The optional に stays visible after the blank, so the options drop theirs there.
    choices: (_answer, sentence) => {
      const niFollows = textOf(sentence).includes("ものともせずに");
      return ["をきっかけ", "を皮切り", "をもと"].map((s) => (niFollows ? s : s + "に"));
    },
    prefer: [175972, 183999, 85394, 190622, 213325],
  },
  {
    slug: "ni-sokushite",
    title: "〜に即して / 〜に則って",
    meaning: "in line with (the facts); in accordance with (a rule or tradition)",
    formation: ["Noun + に即して", "Noun + に則って", "Noun + に即した / に則った + Noun"],
    explanation: [
      "に即して (にそくして) means keeping close to something real, such as facts, experience or the present situation: 現実に即して計画を立てる, \"draw up a plan in line with reality\".",
      "に則って (にのっとって) is its close partner. It means following something fixed that serves as a model: a law, a rule, a tradition or proper form. 規則に則って行う means \"carry out in accordance with the rules\".",
      "So look at the noun. Facts, circumstances and real conditions suit 即して. Customs, ceremonies and established methods suit 則って.",
    ],
    notes: ["則る is an ordinary verb and is often written in kana: ルールにのっとっている, \"it follows the rules\".", "Both are formal. In everyday talk 〜に合わせて (to fit) or 〜のとおりに (just as) does the job."],
    match: { before: [noun], blank: [ni, word("即し", "則し", "則っ", "のっとっ"), te] },
    choices: ["に反して", "を問わず", "に先立って"],
    prefer: [116459, 11794383, 122582, 78396],
    readings: { 122582: { 方: "かた" } },
  },
  {
    slug: "ni-terashite",
    title: "〜に照らして",
    meaning: "in light of, judged against",
    formation: ["Noun + に照らして"],
    explanation: [
      "照らす means \"to shine a light on\". に照らして holds something up against a standard and judges it by that: 法律に照らして判断する, \"judge in light of the law\". Typical nouns are laws, facts, experience, knowledge and conscience.",
      "The second half gives the judgement or explanation you reach: it is right, it is clear, it should be done.",
    ],
    notes: ["〜に即して means acting in line with something. 〜に照らして means checking against it to reach a verdict. Both are formal."],
    match: { blank: [ni, word("照らし"), te] },
    choices: ["に反して", "を問わず", "にわたって"],
    prefer: [221642, 120993, 212026],
  },
  {
    slug: "to-aimatte",
    title: "〜と相まって",
    meaning: "coupled with, together with",
    formation: ["Noun + と相まって", "Noun A + と + Noun B + が相まって"],
    explanation: [
      "相まって (あいまって) says that two things act on each other and produce a stronger effect than either would alone. 天気の良さが連休と相まって、大変な人出だった means \"the good weather, coupled with the long weekend, brought out huge crowds\".",
      "Either add one factor to another (AがBと相まって) or name both and put が after the second (AとBが相まって). The second half states the combined result, so it can't be a request or an intention.",
    ],
    notes: ["This is written language. 〜とともに (together with) can simply mean two things happen side by side, but 相まって always means they combine."],
    match: { blank: [word("相まって", "あいまって", "相俟って")] },
    choices: ["先立って", "めぐって", "基づいて"],
    prefer: [149287, 75963],
    readings: { 75963: { 々: "りょう" } },
  },
  {
    slug: "ni-mo-mashite",
    title: "〜にもまして",
    meaning: "even more than, above",
    formation: ["Noun + にもまして", "Question word (何, 誰 …) + にもまして"],
    explanation: [
      "にもまして compares with something that is already high and says this goes further: 以前にもまして忙しい means \"even busier than before\". The implication is that things were busy before too, which plain 以前より doesn't tell you.",
      "After a question word it means \"more than any\": 何にもまして is \"above all else\", 誰にもまして \"more than anyone\".",
    ],
    notes: ["The まして comes from 増す (to increase) and is sometimes written 増して. It sounds rather literary, though 以前にもまして is common in speeches and letters."],
    match: [
      { blank: [ni, word("も"), word("まして")] },
      { blank: [ni, word("も"), word("増し"), te] },
    ],
    choices: ["にとって", "につれて", "をもとに"],
    prefer: [109315, 200110, 110171, 187675, 868204],
    readings: { 109315: { 物: "もの" } },
    skip: [143199], // English says "as … as"
  },
  {
    slug: "ikan",
    title: "〜いかん",
    meaning: "depending on; (regardless of) what … may be",
    formation: ["Noun + (の) + いかんで / いかんによって", "Noun + (の) + いかんによる / にかかっている", "Noun + のいかんにかかわらず / を問わず"],
    explanation: [
      "いかん (sometimes written 如何) is a formal noun meaning \"how something is\" or \"how it turns out\". 結果いかんで means \"depending on the result\": 結果いかんでは、計画を変える, \"depending on the results, we'll change the plan\".",
      "With によらず, にかかわらず or を問わず it turns into \"regardless of\": 理由のいかんを問わず、返金はできません, \"no refunds can be given, whatever the reason\". This is standard wording in rules and notices.",
    ],
    notes: [
      "〜次第で says \"depending on\" in ordinary conversation. いかん is for contracts, notices and speeches.",
      "Don't mix it up with いかん meaning \"that won't do\" (行ってはいかん), a blunt spoken form of いけない.",
    ],
    match: { before: [any(particle("の"), noun)], blank: [word("いかん", "如何")], after: [any(ni, wo, particle("で"))] },
    choices: ["まま", "つもり", "とおり"],
    prefer: [125054, 143242, 210037, 81107, 116001, 121342, 143274, 119893],
    readings: { 121342: { 万: "ばん" }, 143274: { 如何: "いかん" }, 119893: { 如何: "いかん" } },
    skip: [173644], // いかん appears twice
  },
  {
    slug: "wa-oroka",
    title: "〜はおろか",
    meaning: "let alone, not to mention",
    formation: ["Noun + はおろか", "Verb dictionary form + の / こと + はおろか"],
    explanation: [
      "AはおろかB says that A is out of the question, and that even B, something easier or more basic, isn't the case either. B usually takes も, さえ or すら: 漢字はおろか、ひらがなも読めない means \"can't even read hiragana, let alone kanji\".",
      "Mind the order: the harder or more obvious item comes first in Japanese, but last in English.",
      "Most sentences are negative and carry surprise or criticism. It states facts, so don't follow it with a request, an order or an intention.",
    ],
    notes: ["〜どころか can do the same job, but it can also flatly correct what someone thinks (\"far from it\"). はおろか can't."],
    accept: { はおろか: ["どころか", "はもちろん", "はもとより"] },
    match: { blank: [wa, word("おろか", "疎か")], after: [not(any(pos("助動詞"), ni))] },
    choices: ["をめぐって", "に応じて", "を通じて"],
    prefer: [3447496, 159150, 208596, 82127, 162410],
  },
  {
    slug: "wa-sate-oki",
    title: "〜はさておき",
    meaning: "setting aside, leaving aside",
    formation: ["Noun + はさておき", "Question or 〜かどうか + はさておき"],
    explanation: [
      "はさておき puts a topic to one side so you can move on to what matters more right now: 値段はさておき、色が気に入らない, \"price aside, I don't like the colour\". You aren't denying that the first topic matters, only postponing it.",
      "冗談はさておき (joking aside) is a set phrase for turning serious, and それはさておき (that aside) changes the subject.",
    ],
    notes: [
      "〜はともかく is very close and more conversational. It often weighs two things against each other (A may be so-so, but B is good), while さておき simply shelves A.",
      "何はさておき means \"before anything else\".",
    ],
    accept: { はさておき: ["はさておいて", "はともかく", "はともかくとして"], はさておいて: ["はさておき", "はともかく", "はともかくとして"], 187695: ["はともあれ"] },
    match: [
      { blank: [wa, word("さておき")] },
      { blank: [wa, word("さておい"), te] },
    ],
    choices: ["をめぐって", "に基づいて", "にわたって"],
    prefer: [12574118, 127125, 175870, 85801, 146110, 74852, 187695, 146108],
    skip: [205504, 115883, 78023], // "besides", "except": not setting a topic aside
  },
  {
    slug: "koto-nashi-ni",
    title: "〜ことなしに / 〜なくして",
    meaning: "without, if there is no …",
    formation: ["Verb dictionary form + ことなしに", "Noun + なくして(は)"],
    explanation: [
      "Both name something you can't do without. ことなしに follows a verb and なくして follows a noun: 働くことなしに生活はできない, \"you can't live without working\"; 愛なくして家族とは言えない, \"without love you can't call it a family\".",
      "The second half is usually negative or says that something is impossible, so the sentence amounts to \"A is essential for B\". Adding は (なくしては, ことなしには) makes the condition stronger.",
    ],
    notes: [
      "The N2 form 〜ことなく describes doing something without another thing happening (休むことなく働く, work without resting). ことなしに leans towards a necessary condition.",
      "Don't confuse なくして with をなくして from なくす, \"to lose\". The grammar point has no を.",
    ],
    accept: { なくして: ["なしに", "なしで"], 無くして: ["なしに", "なしで"], 180368: ["ことなく"], 77389: [] },
    match: [
      { before: [dictionaryForm], blank: [word("こと", "事"), word("なし", "無し"), ni] },
      { before: [noun], blank: [all(adjective, word("なく", "無く")), word("し"), te] },
    ],
    en: /\b(without|no|nothing|nobody)\b/i,
    choices: (answer) => (textOf(answer).startsWith("こと") ? ["とおりに", "ばかりに", "ついでに"] : ["をもって", "をめぐって", "に応じて"]),
    prefer: [5804552, 1000755, 5013, 122029, 180368, 9974873, 77389],
    skip: [2030654, 9550195, 9930516, 186694],
  },
  {
    slug: "naradewa",
    title: "〜ならでは",
    meaning: "unique to, only … could",
    formation: ["Noun + ならではの + Noun", "Noun + ならではだ"],
    explanation: [
      "ならでは says that something good is found only with this person, place or thing: 京都ならではの景色 means \"scenery you only get in Kyoto\". It normally comes before a noun, linked by の.",
      "It is a compliment, so it's a favourite of travel guides, menus and advertising. For something bad, or a neutral property, use 〜特有の (peculiar to) instead.",
    ],
    notes: ["〜らしい says something is typical of its kind. 〜ならでは goes further: nobody and nowhere else could offer it."],
    match: { before: [noun], blank: [word("ならでは")] },
    choices: ["だらけ", "をめぐって", "に先立って"],
    prefer: [3423911, 11025020],
  },
  {
    slug: "tomo",
    title: "〜とも",
    meaning: "even if, however much, no matter what",
    formation: ["い-adjective stem + く + とも (寒くとも)", "〜ない → 〜なくとも", "Verb volitional + とも (行こうとも)"],
    explanation: [
      "とも is a literary ても. It grants a condition and says the main point holds regardless: 苦しくともあきらめない, \"even if it's hard, I won't give up\".",
      "After the volitional form it often pairs with a question word or たとえ: 何が起ころうとも is \"whatever happens\", 誰が反対しようとも \"no matter who objects\". What follows is usually a firm decision or a judgement that won't change.",
    ],
    notes: [
      "少なくとも (at least) and 遅くとも (at the latest) are fixed adverbs made this way.",
      "In 〜ようともしない (\"doesn't even try to\") the と and も do a different job, so don't read that as \"even if\".",
    ],
    match: {
      before: [any((t) => t.pos === "形容詞" && /く$/.test(t.s), all(pos("助動詞"), word("う", "よう", "なく")))],
      blank: [word("とも")],
      after: [not(base("する"))],
    },
    en: /\b(even if|no matter|however|whatever|wherever|whoever|come what may|in spite)\b/i,
    choices: ["のに", "ながら", "ので"],
    prefer: [162157, 203566, 203505, 99684, 199432, 199459, 229755, 203477],
    skip: [199532], // 降ろう read as くだろう
  },
  {
    slug: "to-iedomo",
    title: "〜といえども",
    meaning: "even, even though",
    formation: ["Noun + といえども", "Plain form + といえども"],
    explanation: [
      "といえども takes someone or something you'd expect to be an exception and says that the rule applies all the same: 専門家といえども、間違えることはある, \"even experts make mistakes\".",
      "It can also grant a fact, like \"although\": 春といえども、朝はまだ寒い, \"although it's spring, the mornings are still cold\". After いかに or たとえ it means \"however\" or \"even if\".",
    ],
    notes: [
      "It is stiff and written, at home in laws, essays and sayings. In conversation use でも for \"even\" and 〜といっても or けれど for \"although\".",
      "The saying 中らずといえども遠からず means \"not spot on, but not far off\".",
    ],
    accept: { 144777: ["であっても", "とはいえ"], 603271: ["とはいえ"], 85200: ["とはいえ"] },
    match: { blank: [word("と"), word("いえ", "言え"), word("ども")] },
    choices: ["とあって", "だけに", "ばかりに"],
    prefer: [144777, 603271, 85200, 178263],
  },
  {
    slug: "to-wa-ie",
    title: "〜とはいえ",
    meaning: "though it is true that …, be that as it may",
    formation: ["Plain form + とはいえ", "Noun or な-adjective (+ だ) + とはいえ", "Sentence。 + とはいえ、…"],
    explanation: [
      "とはいえ admits that something is true, then limits what follows from it: 夏とはいえ、夜は寒い, \"it may be summer, but the nights are cold\". The second half is the speaker's comment, or a fact that doesn't fit what you'd expect.",
      "It can also start a sentence, meaning \"that said\": とはいえ、まだ時間はある, \"that said, there's still time\".",
    ],
    notes: [
      "〜といえども is stiffer and tends to state general rules (\"even an expert …\"). とはいえ usually speaks about the actual case at hand.",
      "Don't confuse it with 〜とはいえない, \"you can't say that …\".",
    ],
    accept: { とは言え: ["といっても"], とはいえ: ["といっても"] },
    match: { blank: [word("と"), wa, word("いえ", "言え")], after: [not(any(word("ない", "なかっ", "ませ", "ど", "ば", "ぬ", "ます"), pos("助動詞")))] },
    choices: ["とあって", "からには", "とたんに"],
    prefer: [229160, 76485, 10644033],
    readings: { 76485: { 凡: "ぼん" } },
    skip: [124096, 74923], // 傍目八目 and 玲姉 misread
  },
  {
    slug: "to-omoikiya",
    title: "〜(か)と思いきや",
    meaning: "just when you'd think …; contrary to expectation",
    formation: ["Plain form + (か) + と思いきや", "Noun or な-adjective (+ なの) + かと思いきや"],
    explanation: [
      "と思いきや sets up a natural expectation and then overturns it: 終わったかと思いきや、また始まった, \"just when I thought it was over, it started again\". Whatever follows is a surprise.",
      "The expected part can be a verb, an adjective or a noun, and か is often added before と. The result has already happened or been discovered, so no request or intention can follow.",
    ],
    notes: ["〜かと思ったら can say the same in plain speech. 思いきや always means the guess was wrong and gives a story a dramatic twist."],
    match: { blank: [word("と"), word("思い", "おもい"), word("き"), word("や")] },
    choices: ["とばかりに", "とあって", "からには"],
    prefer: [76908, 74456],
  },
  {
    slug: "mono-wo",
    title: "〜ものを",
    meaning: "if only; would have … but",
    formation: ["Conditional (〜ば / 〜たら) + いい / よかった + ものを", "Plain form + ものを"],
    explanation: [
      "ものを closes a thought about how things should have gone, with regret or reproach that they didn't: 早く言えばいいものを, \"if only you'd said so sooner\". The sentence often stops right there and leaves the complaint hanging.",
      "It can also join two clauses, much like のに: 黙っていればよかったものを、つい話してしまった, \"I should have kept quiet, but I let it slip\".",
    ],
    notes: ["のに is wider and more neutral. ものを is always about something undone or badly done, and sounds a little old-fashioned.", "Don't confuse it with the ordinary noun もの + を (食べるものを買う, buy something to eat)."],
    match: { before: [any(all(pos("助動詞"), word("う")), all(adjective, word("いい", "よい")))], blank: [word("もの"), wo], after: [END] },
    choices: ["だけに", "ばかりに", "とたんに"],
    prefer: [118624],
  },
  {
    slug: "nagara-ni",
    title: "〜ながらに / 〜ながらの",
    meaning: "while, as; just as (it has been since)",
    formation: ["Noun or verb stem + ながらに(して) + clause", "Noun or verb stem + ながらの + Noun"],
    explanation: [
      "This ながら describes a state that stays unchanged. It works only with a small set of words: 生まれながら (from birth), 昔ながら (as in the old days), 涙ながら (in tears), 居ながら (without leaving where one is).",
      "Use に before a verb or adjective and の before a noun: 涙ながらに語る, \"tell in tears\"; 昔ながらの店, \"a shop just as it was in the old days\".",
      "ながらにして is a slightly stronger ながらに: 家に居ながらにして世界を旅する, \"travel the world without leaving home\".",
    ],
    notes: ["The everyday ながら (音楽を聞きながら, while listening to music) links two actions and takes no に or の. You can't make new ながらに phrases freely, so learn these as vocabulary."],
    match: [
      { blank: [word("ながら"), any(ni, particle("の"))], before: [any(noun, word("居", "い"))] },
      { blank: [word("生まれながら", "昔ながら"), any(ni, particle("の"))] },
    ],
    choices: nagaraOptions,
    prefer: [86243, 214432, 10169483, 203865, 11099298, 3402686, 11030869, 88354],
    skip: [155549, 76268, 195555],
  },
  {
    slug: "tokoro-wo-polite",
    title: "〜ところを (although)",
    meaning: "although it's a time when …; when you are …",
    formation: ["い-adjective + ところ(を)", "Noun + の + ところ(を)", "Verb plain form + ところ(を)"],
    explanation: [
      "This ところ is the situation someone is in. ところを acknowledges that you're putting them to trouble in spite of it, then goes on to thank, apologise or ask: お休みのところをすみません, \"I'm sorry to disturb you while you're resting\".",
      "It is a fixed part of polite Japanese. お忙しいところ (when you're so busy) opens countless emails and phone calls, and 遠いところを (although it's so far) thanks a visitor for making the journey.",
    ],
    notes: ["を is often dropped, especially before すみません, 恐れ入りますが and ありがとうございます.", "お忙しい中 means much the same as お忙しいところ and is just as common."],
    match: { before: [word("お忙しい", "忙しい", "遠い", "お疲れ")], blank: [word("ところ")], after: [any(wo, word("すみません", "、"))] },
    en: /\b(thank|sorry)\b/i,
    choices: ["こと", "わけ", "はず"],
    prefer: [188713, 9540461, 226592, 12523338],
  },
  {
    slug: "wo-ii-koto-ni",
    title: "〜をいいことに",
    meaning: "taking advantage of, using … as a convenient excuse",
    formation: ["Noun + をいいことに", "Plain form + の + をいいことに", "Noun or な-adjective + な + のをいいことに"],
    explanation: [
      "をいいことに says that someone uses a situation for selfish ends: 親が留守なのをいいことに、一晩中遊んだ, \"taking advantage of his parents being away, he partied all night\".",
      "The speaker disapproves. The situation itself may be harmless, such as someone's kindness or absence, but what the person does with it is wrong.",
    ],
    notes: ["To say you make good use of a chance, choose 〜を生かして or 〜を利用して. をいいことに always criticises."],
    match: { blank: [wo, word("いい", "よい", "良い"), word("こと", "事"), ni] },
    choices: ["を皮切りに", "を限りに", "を問わず"],
    prefer: [167580, 90790, 114663],
    skip: [76811],
  },
  {
    slug: "ni-taru",
    title: "〜に足る",
    meaning: "worthy of, good enough to",
    formation: ["Verb dictionary form + に足る + Noun", "Noun + に足る + Noun (信頼に足る人)", "取るに足らない (fixed phrase)"],
    explanation: [
      "足る is an old form of 足りる, \"to be enough\". に足る after a verb, or after a noun such as 信頼 (trust), means that something has what it takes to be treated that way: 信頼するに足る人, \"a person worthy of trust\". It can also mean \"sufficient to\": 生活するに足る収入, \"an income sufficient to live on\".",
      "The negative lives on in the everyday phrase 取るに足らない, literally \"not worth picking up\", so \"trivial\" or \"insignificant\".",
    ],
    notes: [
      "〜に値する (deserve) is close and is used for praise and criticism alike. に足る is about reaching a sufficient level.",
      "Apart from 取るに足らない, this is written style. You may also see に足りる.",
    ],
    accept: { に足らない: ["に足[た]りない"] },
    match: [
      { before: [any(all(verb, dictionaryForm), word("なす"))], blank: [ni, word("足る")] },
      { before: [all(verb, dictionaryForm)], blank: [ni, word("足ら"), word("ない")] },
    ],
    choices: (answer) => (textOf(answer).endsWith("ない") ? ["に限らない", "に反しない", "に応じない"] : ["に反する", "に関する", "に伴う"]),
    prefer: [220215, 205421, 228489, 137513, 164180, 105172],
    skip: [141284, 205143, 195887, 197340], // 197340: "a small fortune" gives no hint of the blank
  },
];
