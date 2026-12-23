import { any, aux, base, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, te, textOf, type GrammarSource } from "../source";

const ni = particle("に");
const wa = particle("は", "係助詞");
const nai = aux("ない", "ない");
const nakatta = aux("ない", "なかっ");
const ta = aux("た", "た");
const zu = aux("ぬ", "ず");
const naAdjective: Pred = (t) => t.pos === "名詞" && t.d1 === "形容動詞語幹";
const minasu = base("みなす", "見なす", "見做す");
const negative = (toks: Tok[]) => toks.some((t) => t.base === "ない" || (t.pos === "助動詞" && t.base === "ん") || (t.pos === "助動詞" && t.base === "ぬ"));

/** 死ね → 死な: a potential verb's stem back to the plain negative stem. */
const plainNegativeStem = (s: string) =>
  s.replace(/[えけげせてねべめれ]$/, (k) => "わかがさたなばまら"["えけげせてねべめれ".indexOf(k)]);

export const points: GrammarSource[] = [
  {
    slug: "you-ni-mo-nai",
    title: "〜(よ)うにも〜ない",
    meaning: "even if one tries to, one can't",
    formation: ["Verb volitional (買おう, 食べよう) + にも + potential verb in the negative", "Verb volitional + にも + a reason it can't be done (お金がない, 時間が足りない …)"],
    explanation: [
      "Use this when you want to do something, or would do it, but something stands in the way. 帰ろうにも帰れない means \"I can't go home even if I want to\". The same verb often comes twice: first as the volitional, then as a negative potential.",
      "The second half can also just name the obstacle: 電話しようにも番号が分からない, \"I'd call, but I don't know the number\".",
    ],
    notes: [
      "The first verb must be something you do on purpose, and the second half is always about being unable to. It can't be a request or a decision.",
      "〜に〜ない (泣くに泣けない) is close, but there it's feelings or your position that hold you back. 〜ようにも suits outside obstacles: no money, no train, no tools.",
    ],
    match: { blank: [verb, aux("う"), ni, particle("も", "係助詞")] },
    require: negative,
    prefer: [10306428, 4851195],
    choices: (answer) => [`${answer[0].base}からには`, `${answer[0].base}そばから`, `${answer[0].base}なり`],
  },
  {
    slug: "ni-ni-nai",
    title: "〜に〜ない",
    meaning: "can't …, however much one may want to",
    formation: ["Verb dictionary form + に + the same verb, potential negative (泣くに泣けない)"],
    explanation: [
      "The verb is said twice, with に between: first in the dictionary form, then as \"can't\". 泣くに泣けない is \"I want to cry but can't\", and 引くに引けない is \"unable to back down now\".",
      "What stops you is usually your feelings, your duties or the position you're in, not a missing tool or a closed door. It often sounds rueful or trapped.",
    ],
    notes: [
      "Only a small set of verbs is common here: 泣く, 笑う, 引く, 言う, 死ぬ, やめる and a few others. Learn them as set phrases.",
      "Some fixed phrases use れる in place of the potential, such as やむにやまれず (compelled to, unable to hold back; also written 已むに已まれず) and 言うに言われぬ (beyond words).",
      "Compare 〜(よ)うにも〜ない, which points to a practical obstacle.",
    ],
    match: [
      { before: [dictionaryForm], blank: [ni, base("死ねる", "泣ける", "引ける", "言える", "笑える", "帰れる", "行ける", "進める"), nai] },
      // kuromoji doesn't know 已む: 已 / むに / 已 / ま / れ / ず
      { before: [word("已"), word("むに")], blank: [word("已"), word("ま"), word("れ"), word("ず")] },
    ],
    prefer: [10154368, 1689927],
    readings: { 1689927: { 已: "や" } },
    choices: (answer) => {
      if (answer[0].s === "已") return ["已まれて", "已まずに", "已んで"];
      const rest = textOf(answer.slice(1));
      return [`に${plainNegativeStem(answer[1].s)}ない`, `ほど${rest}`, `と${rest}`];
    },
  },
  {
    slug: "ni-atai-suru",
    title: "〜に値する",
    meaning: "be worth, deserve",
    formation: ["Noun + に値する", "Verb dictionary form + に値する", "Negative: 〜に値しない"],
    explanation: [
      "値 (あたい) is \"value\", so AはBに値する says that A has enough value or merit to earn B. 尊敬に値する人 is \"a person worthy of respect\".",
      "B is often a noun of judgement: 称賛 (praise), 注目 (attention), 一考 (some thought). With a verb it means \"worth doing\": 読むに値する本, \"a book worth reading\".",
    ],
    notes: [
      "It's formal and weighs up merit. For everyday \"worth doing\", 〜価値がある (読む価値がある) is more usual.",
      "It works for bad things too: 罰に値する, \"deserve punishment\".",
    ],
    match: [
      { before: [ni], blank: [base("値する", "あたいする")] },
      { before: [ni], blank: [word("値", "あたい"), base("する")] },
    ],
    prefer: [175161, 2700232, 2296126, 8441341, 112643, 1658388, 210928, 110236],
    skip: [112447, 2296113, 117282, 1752886],
    choices: (answer) => ["反", "関", "対"].map((k) => textOf(answer).replace(/値|あたい/, k)),
  },
  {
    slug: "to-minasu",
    title: "〜とみなす",
    meaning: "regard as, consider to be",
    formation: ["Noun + とみなす", "Plain form + とみなす (な-adjectives and nouns may take だ)", "Passive: 〜とみなされる"],
    explanation: [
      "AをBとみなす means that someone judges A to be B, or treats it as B. 返事がなければ欠席とみなします is \"If there is no reply, we will treat you as absent\".",
      "The passive is very common, because it lets you describe a general view without saying whose it is: この絵は傑作とみなされている, \"This painting is regarded as a masterpiece\".",
    ],
    notes: [
      "It's firmer than 〜と思う. みなす sets a label or a category, which is why rules and contracts like it: the label holds whether or not it's strictly true.",
      "The kanji spelling is 見なす or 見做す. Kana is just as common.",
    ],
    match: [
      { before: [particle("と")], blank: [(t) => minasu(t) && t.form === "未然形", base("れる")] },
      { before: [particle("と")], blank: [(t) => minasu(t) && t.form !== "未然形"] },
    ],
    prefer: [159232, 192865, 188510, 101742, 125257, 159398, 80039, 169017],
    choices: (answer) => ["見逃", "見落と", "見渡"].map((k) => textOf(answer).replace(/^(みな|見な|見做)/, k)),
  },
  {
    slug: "iu-made-mo-nai",
    title: "〜は言うまでもない",
    meaning: "needless to say; it goes without saying",
    formation: ["Plain form (な-adjective / noun + である) + こと / の + は言うまでもない", "Noun + は言うまでもなく, … (not to mention)", "言うまでもなく, … (at the start of a sentence)"],
    explanation: [
      "Literally \"it doesn't even get as far as saying it\": the point is so obvious that words aren't needed. 健康が大切なのは言うまでもない is \"It goes without saying that health matters\".",
      "Turned into 言うまでもなく, it leads into the rest of the sentence. After a noun it means \"not to mention\", naming the obvious case before the less obvious one: 平日は言うまでもなく、日曜日も忙しい, \"I'm busy on Sundays too, not to mention weekdays\".",
    ],
    notes: [
      "Its neighbour 〜はおろか also means \"let alone\", but leans towards complaint or surprise. 言うまでもなく is neutral.",
      "〜までもない attaches to other verbs as well: 調べるまでもない, \"no need to look it up\".",
    ],
    match: { blank: [any(base("言うまでもない", "いうまでもない"), word("言うまでもなく", "いうまでもなく"))] },
    prefer: [175539, 192648, 174764, 151334, 203255, 2048913, 91033, 175531],
    choices: (answer) => {
      const adverb = answer[0].s.endsWith("く");
      const tail = adverb ? "なく" : "ない";
      return [`言いようが${tail}`, `言うはずが${tail}`, adverb ? "言うともなく" : "言いかねない"];
    },
  },
  {
    slug: "bekarazu",
    title: "〜べからず",
    meaning: "must not (signs, proverbs)",
    formation: ["Verb dictionary form + べからず", "する → すべからず (also するべからず)", "Before a noun: 〜べからざる + noun"],
    explanation: [
      "べからず is the classical negative of べし (should, must). Today it lives on notices, in rules and in sayings: 入るべからず, \"Keep out\".",
      "Before a noun it becomes べからざる, a stiff written form meaning \"that must not be\" or \"that cannot be\": 許すべからざる行為, \"an unforgivable act\". 欠くべからざる, \"indispensable\", is the one you'll meet most.",
    ],
    notes: [
      "Nobody says this to a person face to face, except as a joke. In speech use 〜てはいけない, and on a modern notice 〜ないでください or 〜禁止.",
      "Proverbs may keep an old verb form before it, as in 初心忘るべからず, where modern Japanese has 忘れる.",
    ],
    match: { blank: [aux("べし", "べから"), aux("ぬ")] },
    prefer: [224487, 10820483, 11924166, 1041307, 6766257, 143747, 6766301, 2253215],
    skip: [10999797, 76763, 2243184, 870378, 149268, 174034, 147415, 76623, 415152, 76179, 173750, 6766260],
    readings: { 2253215: { 忘: "わす" } },
    choices: ["べし", "べき", "べく"],
  },
  {
    slug: "majiki",
    title: "〜まじき",
    meaning: "unbecoming of, that one must not do",
    formation: ["Noun + に / として + あるまじき + noun", "Verb dictionary form + まじき + noun (する → すまじき / するまじき)"],
    explanation: [
      "まじき is a classical \"should not\" that only survives before a noun. In modern Japanese it's nearly always in the frame 〜にあるまじき or 〜としてあるまじき: conduct that someone in that position must never show.",
      "The noun in front is a role with standards to live up to, and the noun after it is something like 行為 (act), 態度 (attitude) or 発言 (remark). 医者にあるまじき発言 is \"a remark no doctor should make\".",
    ],
    notes: [
      "It's a severe, formal criticism, at home in news reports and speeches. 許すまじき (unforgivable) is another set phrase.",
      "〜らしからぬ is milder: it says something is unlike the person, not that it's wrong.",
    ],
    match: { before: [verb], blank: [aux("まじ", "まじき")] },
    prefer: [8318782],
    choices: ["べき", "ごとき", "らしき"],
  },
  {
    slug: "taru-mono",
    title: "〜たるもの",
    meaning: "one who is …; anyone worthy of being called …",
    formation: ["Noun (a role or position) + たるもの(は) + what such a person should do", "Noun + たる + に / べき (being …)"],
    explanation: [
      "たる is an old form of である, \"to be\", so 教師たるもの is \"one who is a teacher\". It holds the role up as a standard, and the rest of the sentence says how such a person ought to behave: 教師たるもの、手本を示すべきだ, \"A teacher should set an example\".",
      "Expect べきだ, なければならない, てはいけない or a prohibition to follow. A plain fact about someone doesn't fit.",
      "たる also appears without もの in stiff writing: 王たるにふさわしい人, \"a person fit to be king\".",
    ],
    notes: [
      "It's formal and rather preachy: speeches, essays, or someone laying down the law. もの may be written 者.",
      "〜として is the neutral \"as a …\". たるもの only suits roles that carry some dignity or duty.",
    ],
    match: [
      { before: [pos("名詞")], blank: [aux("たり", "たる"), word("もの")] },
      { before: [any(pos("名詞"), word("子"))], blank: [word("たる"), word("者")] },
      { before: [pos("名詞")], blank: [word("たる")], after: [any(ni, aux("べし"))] },
    ],
    prefer: [11195053, 190914, 184291, 76102, 106485, 75109],
    readings: { 190914: { 者: "もの" }, 76102: { 者: "もの", 命: "めい" } },
    skip: [2948385, 210564, 149206, 219653, 125286, 149646, 117690, 116642],
    choices: (answer) => (answer.length > 1 ? ["べき", "まじき", "なき"].map((k) => k + answer[1].s) : ["まじき", "だった", "べき"]),
  },
  {
    slug: "gotoki",
    title: "〜ごとく / 〜ごとき",
    meaning: "like, as, as if (literary)",
    formation: ["Noun + の + ごとく (before a verb or clause)", "Noun + の + ごとき + noun", "Verb plain form + (か)の / が + ごとく"],
    explanation: [
      "This is the literary version of 〜ように and 〜ような. ごとく describes how something is done (矢のごとく飛ぶ, \"fly like an arrow\"), while ごとき comes before a noun (夢のごとき一日, \"a dreamlike day\").",
      "With a verb you'll often see かのごとく, \"as if\", for something that isn't really so: 知っているかのごとく話す, \"talk as if one knew\".",
    ],
    notes: [
      "The sentence-ending form is ごとし, known from the proverb 光陰矢のごとし (time flies like an arrow). The kanji is 如.",
      "Straight after a person, with no の, ごとき looks down on them: お前ごときに, \"to the likes of you\". Used of yourself (私ごとき) it's humble.",
    ],
    accept: { ごとく: ["ように"], 如く: ["ように"], 如き: ["ような"] },
    match: { before: [any(particle("の"), particle("が"))], blank: [any(word("ごとく", "如く"), word("ごとき", "如き"))] },
    prefer: [10497148, 8963349, 6744614, 102320, 78275, 3416701, 228757, 198958],
    readings: { 78275: { 入り: "いり" } },
    skip: [214546, 76882, 6744677, 6744593, 1808641, 123184, 344764],
    choices: (answer) => (answer[0].s.endsWith("き") ? ["なりの", "ための", "ほかの"] : ["ついでに", "かわりに", "くせに"]),
  },
  {
    slug: "naru-literary",
    title: "〜なる (literary な)",
    meaning: "that is, that are; an old form of な before a noun",
    formation: ["な-adjective stem + なる + noun (偉大なる人物)", "Noun + なる + noun, in set phrases (母なる大地)"],
    explanation: [
      "Before な-adjectives settled on な, they used なる. It survives where a writer wants weight or grandeur: 偉大なる王 says the same as 偉大な王, \"a great king\", but sounds like a title or a speech.",
      "After a noun it means \"that is\": 母なる大地 is \"the earth that is our mother\", in other words \"mother earth\". Letters and speeches also open with 親愛なる, \"dear\".",
    ],
    notes: [
      "This has nothing to do with the verb なる, \"become\". Here it sits between a description and the noun it describes, with no に or と before it.",
      "Some words are now fixed with なる and have no ordinary な form: 単なる (mere), 更なる (further), 大いなる (great).",
      "〜なるもの after a noun is a different use: \"the thing called …\".",
    ],
    match: [
      { before: [any(naAdjective, word("内"))], blank: [aux("なり", "なる")] },
      { before: [any(naAdjective, word("母", "友", "兄弟", "内"))], blank: [(t) => t.pos === "動詞" && t.s === "なる"] },
    ],
    prefer: [217839, 535878, 2349326, 118052, 75317, 206289, 148640, 11119798],
    skip: [145310, 142956, 94247],
    choices: ["べき", "ざる", "まじき"],
  },
  {
    slug: "zu-ni-wa-sumanai",
    title: "〜ずには済まない / 〜ないでは済まない",
    meaning: "can't get away without, can't do without",
    formation: [
      "Verb ない-stem + ずには済まない (する → せずには済まない)",
      "Verb ない-form + では済まない",
      "Noun + なしでは済まない / なしには済まされない",
    ],
    explanation: [
      "済む means that a matter is settled. If it won't be settled without some action, you have to take that action: 謝らずには済まない is \"I can't get away without apologising\".",
      "The pressure comes from outside: duty, social rules, the way things are. 済まされない, \"won't be allowed to pass\", is a stronger variant.",
      "After a noun and なし the idea shifts from duty to need: you can't manage without that thing. 車なしでは済まない is \"can't do without a car\".",
    ],
    notes: [
      "Don't mix it up with 〜ずにはいられない, which is about an urge inside you: 笑わずにはいられない, \"can't help laughing\".",
      "済む is often written in kana. The affirmative 〜ずに済む is the happy opposite: you got by without having to do it.",
    ],
    match: [
      { before: [zu, ni, wa], blank: [base("すむ", "済む"), nakatta, ta] },
      { before: [any(zu, base("ない")), any(ni, aux("だ", "で"), particle("で")), wa], blank: [base("すむ", "済む"), nai] },
      { before: [any(zu, base("ない")), any(ni, aux("だ", "で"), particle("で")), wa], blank: [base("すます", "済ます"), base("れる"), nai] },
    ],
    prefer: [118260, 199455, 162028, 124694],
    skip: [90502, 198091, 159556, 154696, 160886, 221538, 221543],
    choices: (answer) => {
      const past = answer[answer.length - 1].s === "た";
      const settled = answer[1].base === "れる" ? `${answer[0].s}れる` : past ? "すんだ" : "すむ";
      const tail = past ? "なかった" : "ない";
      return [settled, `かまわ${tail}`, `かぎら${tail}`];
    },
  },
  {
    slug: "zu-ni-wa-okanai",
    title: "〜ずにはおかない",
    meaning: "be sure to; never fail to; inevitably cause",
    formation: ["Verb ない-stem + ずにはおかない (する → せずにはおかない)", "Verb ない-form + ではおかない"],
    explanation: [
      "おく is \"to leave as it is\", so 〜ずにはおかない says that something won't be left undone. With a person as subject it shows fierce resolve: 真相を突き止めずにはおかない, \"I will get to the bottom of it, whatever it takes\".",
      "With a thing as subject, it means the effect is bound to happen: 彼の歌は人を感動させずにはおかない, \"His singing never fails to move people\". The verb is then often a causative.",
    ],
    notes: [
      "Three lookalikes: 〜ずにはいられない is an urge you can't hold back, 〜ずには済まない is an obligation you can't dodge, and 〜ずにはおかない is a will or a force that will have its way.",
      "The old negative ぬ gives 〜ずにはおかぬ, with the same meaning.",
    ],
    match: { before: [any(zu, nai), any(ni, particle("で"), aux("だ", "で")), wa], blank: [base("おく", "置く"), any(nai, aux("ぬ", "ぬ"))] },
    prefer: [137508],
    choices: (answer) => ["かまわ", "かぎら", "たり"].map((k) => k + answer[1].s),
  },
  {
    slug: "wo-yogi-naku-sareru",
    title: "〜を余儀なくされる",
    meaning: "be forced to, have no choice but to",
    formation: ["Noun (an action) + を余儀なくされる", "Verb dictionary form + こと + を余儀なくされる", "The cause as subject: 〜を余儀なくさせる (force)"],
    explanation: [
      "余儀 is \"another way\", so 余儀なくされる is to be left with no other way. The noun names the action you didn't want to take: 中止を余儀なくされた, \"was forced to cancel\".",
      "The cause is some force you can't fight, such as weather, illness, money or public opinion, and it often comes first with により, によって or で.",
    ],
    notes: [
      "This belongs to news and formal writing. In conversation people say 〜しかなかった or 〜ざるを得なかった.",
      "Mind the direction. The one who suffers takes される; the thing that forces them takes させる: 雨が中止を余儀なくさせた, \"The rain forced a cancellation\".",
    ],
    match: [
      { before: [particle("を")], blank: [base("余儀ない"), word("さ"), base("れる"), ta] },
      { before: [particle("を")], blank: [base("余儀ない"), word("さ"), base("せる"), ta] },
    ],
    prefer: [3462154, 10781846, 10131907, 2912424, 1255133, 107734, 143343, 151407],
    skip: [148394, 208230],
    readings: { 143343: { 世論: "よろん" } },
    choices: (answer) => (answer.some((t) => t.base === "れる") ? ["禁じられた", "許された", "免れた"] : ["禁じた", "あきらめさせた", "免れさせた"]),
  },
  {
    slug: "te-yamanai",
    title: "〜てやまない",
    meaning: "never cease to, with all one's heart",
    formation: ["Verb て-form + やまない"],
    explanation: [
      "止む (やむ) is \"to stop\", so 〜てやまない is a feeling that never stops. 成功を願ってやまない is \"I sincerely hope for your success\", with the sense that the hope goes on and on.",
      "Only verbs of lasting feeling fit: 愛する, 願う, 祈る, 尊敬する, 期待する. A passing reaction such as 驚く doesn't.",
    ],
    notes: [
      "It's formal and warm, common in speeches, letters and written tributes. It can also describe a noun: 愛してやまない故郷, \"the home town I love so dearly\".",
      "〜てたまらない is also strong, but describes a feeling hard to bear right now, and mostly takes adjectives and 〜たい.",
    ],
    match: { blank: [te, base("やむ", "止む"), nai] },
    prefer: [10792801, 2030684],
    skip: [9677542, 148362],
    choices: ["{te}はならない", "{te}もかまわない", "{te}いられない"],
  },
  {
    slug: "yamu-wo-enai",
    title: "〜やむを得ない",
    meaning: "unavoidable, can't be helped",
    formation: ["Noun + は / も + やむを得ない", "Verb plain form + の / こと + は / も + やむを得ない", "やむを得ない + noun (やむを得ない事情)", "やむを得ず + verb (reluctantly, out of necessity)"],
    explanation: [
      "Literally \"cannot get it to stop\". It accepts that something undesirable has to be: 遅れるのはやむを得ない, \"The delay can't be helped\".",
      "As an adverb it becomes やむを得ず, \"having no other choice\": やむを得ず予定を変えた, \"I had no choice but to change the plan\".",
    ],
    notes: [
      "It says the same as しかたがない but in a composed, formal voice, so it suits business and official notices. やむを得ない事情により (due to unavoidable circumstances) explains an absence without giving details.",
      "やむなく is another adverb with the same sense as やむを得ず. え can be written in kana: やむをえない.",
    ],
    match: [
      { blank: [any(base("やむをえない", "止むを得ない"), (t) => t.base === "やむを得ない")], after: [not(ta)] },
      { blank: [word("やむを得ず", "やむをえず", "止むを得ず")] },
    ],
    prefer: [11792740, 91332, 85297, 185983, 97606, 205358, 109223, 109317],
    skip: [125754, 158687, 156784, 88689],
    choices: (answer) => (answer[0].s.endsWith("ず") ? ["思わず", "相変わらず", "とりあえず"] : ["差し支えない", "申し分ない", "もったいない"]),
  },
  {
    slug: "te-wa-kanawanai",
    title: "〜て(は)かなわない",
    meaning: "can't stand, be unbearably …",
    formation: ["い-adjective: 〜くて(は)かなわない", "な-adjective / Noun + で(は)かなわない", "Verb て-form + はかなわない", "Plain form + の / ん + では (じゃ) + かなわない"],
    explanation: [
      "かなわない is \"to be no match for\". Something is so bad that you can't hold out against it: うるさくてかなわない, \"The noise is unbearable\".",
      "With は, it often complains about a situation that keeps happening or might happen: 毎日残業させられてはかなわない, \"I can't put up with being made to work overtime every day\".",
    ],
    notes: [
      "It's always a complaint, so it goes with heat, noise, boredom and trouble. 〜てたまらない can be used for good or eager feelings (うれしくてたまらない), but 〜てかなわない can't.",
      "In casual speech, above all in western Japan, it turns into かなわん.",
      "Without て, AはBにかなわない keeps its basic meaning: \"A is no match for B\".",
    ],
    accept: { かなわない: ["たまらない"], かなわん: ["たまらん"] },
    match: { before: [any(te, particle("で"), aux("だ", "で"), particle("じゃ"))], blank: [base("かなう", "敵う"), any(nai, aux("ん", "ん"))] },
    prefer: [155232, 3496748, 198902],
    readings: { 198902: { 罰: "ばつ", 百: "ひゃっ", 戒: "かい" } },
    choices: (answer) => ["かまわ", "かぎら", "たり"].map((k) => k + answer[1].s),
  },
  {
    slug: "yue-ni",
    title: "〜ゆえ(に)",
    meaning: "because of, owing to (literary)",
    formation: ["Noun (+ の) + ゆえ(に)", "Verb / い-adjective plain form + (が) + ゆえ(に)", "な-adjective + な + ゆえ(に)", "な-adjective / noun + である + (が) + ゆえ(に)"],
    explanation: [
      "ゆえ (故) is an old noun for \"reason\". 若さゆえの失敗 is \"a mistake made because of youth\", and 病気ゆえに means \"because of illness\". It belongs to essays, speeches and lyrics.",
      "After a verb or adjective, がゆえに stresses that this very thing is the cause: 愛しているがゆえに, \"precisely because I love you\".",
    ],
    notes: [
      "The everyday equivalents are 〜ために and 〜から. ゆえに is too stiff for daily chat.",
      "ゆえに can also open a sentence as \"therefore\", mostly in logic and mathematics: 我思う、ゆえに我あり, \"I think, therefore I am\".",
      "To describe a noun, use ゆえの.",
    ],
    match: [
      { before: [any(pos("名詞"), particle("の"), verb)], blank: [word("ゆえ", "故"), ni] },
      { before: [any(pos("名詞"), particle("の"), particle("が"), verb)], blank: [word("ゆえに", "故に")] },
    ],
    prefer: [10903742, 165015, 148764, 1619847, 971369, 236966, 175946, 191565],
    skip: [195073, 204781, 9594047, 144915, 124603, 75231],
    choices: ["くせに", "なりに", "どころか"],
  },
  {
    slug: "hitotsu-toshite-nai",
    title: "〜として〜ない",
    meaning: "not a single …",
    formation: ["一 + counter (一つ, 一人, 一日 …) + として + negative", "Often with a question word first: 誰一人として, どれ一つとして"],
    explanation: [
      "Take the smallest amount, one, add として, and deny even that: 一つとして同じものはない, \"No two are the same\", literally \"there isn't even one that is the same\".",
      "It's a stronger and more formal version of 一つも〜ない or 一人も〜ない. Adding 誰 or どれ stresses that you checked the whole group: 誰一人として反対しなかった, \"Not one person objected\".",
    ],
    notes: [
      "The number is always one, and the sentence must end in a negative. This is not the として of \"as\" (医者として働く, \"work as a doctor\").",
    ],
    match: [
      { before: [word("ひとり", "一つ", "ひとつ")], blank: [word("として")] },
      { before: [word("１", "一"), word("人")], blank: [word("として")] },
      { before: [word("１", "一"), word("日")], blank: [word("と"), word("し"), word("て")], after: [base("ない")] },
    ],
    require: negative,
    en: /\b(no|not|none|nobody|never|nothing|nor)\b|n't\b/i,
    prefer: [4897856, 118092, 9621038, 174132, 9257710, 143439, 184207, 127456],
    skip: [1520166, 76635],
    choices: ["にして", "をもって", "につれて"],
  },
];
