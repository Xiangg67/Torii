import { all, any, aux, base, not, particle, pos, verb, word, type Match, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, ta, te, textOf, type GrammarSource } from "../source";

const nai: Pred = (t) => t.s === "ない" && t.form === "基本形";
const nakatta: Pred[] = [word("なかっ"), aux("た", "た")];
const arimasen: Pred[] = [word("あり"), aux("ます", "ませ"), aux("ん")];

/** Words followed by ない, なかった or ありません. */
const withNai = (before: Pred[], words: Pred[]): Match[] => [nai, nakatta, arimasen].map((end) => ({ before, blank: [...words, ...(Array.isArray(end) ? end : [end])] }));

const koto = word("こと", "事");
const wake = word("わけ");
const deWa = [all(word("で"), any(pos("助詞"), pos("助動詞"))), word("は")];
/** ている, ています, ていた or てる. */
const teIru: Pred[][] = [
  [te, all(base("いる"), dictionaryForm)],
  [te, word("い"), aux("ます", "ます")],
  [te, word("い"), aux("た", "た")],
  [all(word("てる"), verb)],
];

const isPolite = (answer: Tok[]) => answer.some((t) => t.base === "ます" || t.base === "です");
const isPast = (answer: Tok[]) => answer[answer.length - 1].base === "た";

/** Wrong options in the same tense and politeness as the answer. */
const inflected =
  (forms: { plain: string[]; past?: string[]; polite?: string[]; politePast?: string[] }) =>
  (answer: Tok[]): string[] => {
    if (isPolite(answer)) return (isPast(answer) ? forms.politePast : forms.polite) ?? forms.plain;
    return (isPast(answer) ? forms.past : undefined) ?? forms.plain;
  };

const noChoiceOptions = inflected({
  plain: ["わけがない", "ことはない", "つもりはない"],
  past: ["わけがなかった", "ことはなかった", "つもりはなかった"],
  polite: ["わけがありません", "ことはありません", "つもりはありません"],
});

export const points: GrammarSource[] = [
  {
    slug: "wake-ga-nai",
    title: "〜わけがない",
    meaning: "there's no way that; it can't possibly be",
    formation: ["Verb / い-adjective (plain form) + わけがない", "な-adjective + な + わけがない", "Noun + の / である + わけがない"],
    explanation: [
      "わけ is a reason or logic, so わけがない says there is no logic by which something could be true. It's the speaker's strong denial: 彼が知っているわけがない, there's no way he knows.",
      "The verb before it stays in its normal positive form, and わけがない supplies the \"no\". After a negative it flips: 知らないわけがない means \"there's no way he doesn't know\", so he surely does.",
    ],
    notes: [
      "Don't mix it up with わけではない. 高いわけがない is \"it can't possibly be expensive\"; 高いわけではない is only \"it's not that it's expensive\".",
      "はずがない means nearly the same. In speech the が often drops: 知ってるわけないでしょう.",
    ],
    accept: { わけがない: ["わけはない", "はずがない", "はずはない"] },
    match: withNai([], [wake, particle("が")]),
    choices: inflected({
      plain: ["わけだ", "かもしれない", "に違いない"],
      past: ["わけだった", "かもしれなかった", "に違いなかった"],
      polite: ["わけです", "かもしれません", "に違いありません"],
    }),
    prefer: [10910925, 10050266, 10181528, 4900568, 12776411, 3241739],
    skip: [10999774, 2190027, 144914],
  },
  {
    slug: "wake-dewa-nai",
    title: "〜わけではない",
    meaning: "it doesn't mean that; it's not that; not all, not always",
    formation: [
      "Verb / い-adjective (plain form) + わけではない",
      "な-adjective + な + わけではない",
      "Plain sentence or noun + という + わけではない",
    ],
    explanation: [
      "わけではない corrects a conclusion the listener might draw. 嫌いなわけではない, it's not that I dislike it (though you may think so from what I said or did).",
      "With words such as いつも (always), 全部 (all) or みんな (everyone), it denies only the \"all\" part: いつも暇なわけではない, I'm not always free. Sometimes I am.",
    ],
    notes: [
      "わけじゃない is the spoken form; わけではありません is polite.",
      "It's a partial or gentle denial. わけがない is a flat \"impossible\", and わけにはいかない is about what you can't allow yourself to do.",
    ],
    accept: { わけではない: ["わけじゃない"], わけではありません: ["わけじゃありません", "わけではないです", "わけじゃないです"] },
    match: withNai([], [wake, ...deWa]),
    choices: inflected({
      plain: ["わけだ", "はずだ", "に違いない"],
      past: ["わけだった", "はずだった", "に違いなかった"],
      polite: ["わけです", "はずです", "に違いありません"],
    }),
    en: /n['’]t|\bnot\b/i,
    prefer: [82454, 2255862, 160495, 11686075, 11563295, 10901574, 85026, 8400561],
  },
  {
    slug: "wake-ni-wa-ikanai",
    title: "〜わけにはいかない",
    meaning: "can't very well, can't afford to (it wouldn't be right)",
    formation: ["Verb (dictionary form) + わけにはいかない", "Verb (ない-form) + わけにはいかない (have to)"],
    explanation: [
      "Use it when you could physically do something, but your duty, your position or common sense won't let you. 今日は休むわけにはいかない, I can't very well take today off (there's a meeting, people are counting on me).",
      "After ない the two negatives cancel out, and it means you have no choice but to do it: 行かないわけにはいかない, I can't not go, so I have to.",
    ],
    notes: [
      "For a lack of ability, use the potential form instead: 泳げない, I can't swim.",
      "It's about an action you can't allow. わけではない, which looks similar, only corrects an impression: 休むわけではない, it's not that I'm taking the day off.",
    ],
    match: [
      { before: [any(dictionaryForm, nai)], blank: [wake, word("に"), word("は"), word("いか", "行か"), nai] },
      { before: [any(dictionaryForm, nai)], blank: [wake, word("に"), word("は"), word("いか", "行か"), ...nakatta] },
      { before: [any(dictionaryForm, nai)], blank: [wake, word("に"), word("は"), word("いき", "行き"), aux("ます", "ませ"), aux("ん")] },
    ],
    choices: inflected({
      plain: ["ほうがいい", "しかない", "つもりだ"],
      past: ["ほうがよかった", "しかなかった", "つもりだった"],
      polite: ["ほうがいいです", "しかありません", "つもりです"],
    }),
    prefer: [194466, 179162, 204439, 1629895, 82060, 3983694, 1627579, 233115],
    skip: [10059117, 177497, 165924],
  },
  {
    slug: "ni-chigainai",
    title: "〜に違いない",
    meaning: "must be, no doubt",
    formation: ["Verb / い-adjective (plain form) + に違いない", "Noun / な-adjective + に違いない (no だ)"],
    explanation: [
      "The speaker has no proof, but the evidence points so clearly one way that they are sure: 電気がついている。彼は家にいるに違いない, the lights are on, so he must be at home.",
      "This is the \"must\" of a confident guess, not of duty. For a past event, put the past before it: 忘れたに違いない, he must have forgotten.",
    ],
    notes: [
      "It's surer than だろう (probably) and much surer than かもしれない (might). はずだ is also an expectation, but one based on known facts such as a timetable or a promise.",
      "It sounds a little written or dramatic. In conversation, きっと〜だ is more usual. You'll see it in kana too: にちがいない.",
    ],
    match: [
      { blank: [particle("に"), word("違い", "ちがい"), nai] },
      { blank: [particle("に"), word("違い", "ちがい"), ...arimasen] },
    ],
    choices: inflected({
      plain: ["はずがない", "とは限らない", "わけではない"],
      polite: ["はずがありません", "とは限りません", "わけではありません"],
    }),
    en: /\bmust\b/i,
    prefer: [194564, 218080, 98893, 160573, 110492, 172413, 195534, 85891],
    skip: [225177, 231038, 213339, 208018, 93003, 217472],
  },
  {
    slug: "to-wa-kagiranai",
    title: "〜とは限らない",
    meaning: "not necessarily, not always",
    formation: ["Verb / い-adjective (plain form) + とは限らない", "Noun / な-adjective + (だ) + とは限らない"],
    explanation: [
      "限る means \"to limit\". とは限らない says the truth isn't limited to what people assume, so there are exceptions: 高い物がいいとは限らない, expensive things aren't necessarily good.",
      "It often appears with いつも (always), 必ずしも (necessarily), すべて (all) or だからといって (just because).",
    ],
    notes: [
      "It questions a general rule or an expectation. わけではない can do that too, but it can also explain your own feelings or reasons (怒っているわけではない, it's not that I'm angry), where とは限らない doesn't fit.",
    ],
    accept: { とは限らない: ["とも限[かぎ]らない"], とは限りません: ["とも限[かぎ]りません"] },
    match: [
      { blank: [particle("と"), word("は"), word("限ら", "かぎら"), nai] },
      { blank: [particle("と"), word("は"), word("限り", "かぎり"), aux("ます", "ませ"), aux("ん")] },
    ],
    choices: inflected({
      plain: ["に違いない", "はずだ", "わけだ"],
      polite: ["に違いありません", "はずです", "わけです"],
    }),
    en: /n['’]t|\bnot\b/i,
    prefer: [10151328, 198133, 10628686, 149664, 741165, 179683, 145287, 138006],
    skip: [9665651, 85484, 224413],
  },
  {
    slug: "beki",
    title: "〜べき",
    meaning: "should, ought to",
    formation: ["Verb (dictionary form) + べきだ", "する → するべきだ or すべきだ", "Verb + べき + Noun"],
    explanation: [
      "べき says that something is the right thing to do, as a matter of duty or good sense: 約束は守るべきだ, you should keep your promises.",
      "べきだった looks back with regret or blame: もっと早く言うべきだった, I should have said so sooner. Before a noun it needs no particle: 読むべき本, a book one ought to read.",
    ],
    notes: [
      "It's a strong opinion, so aimed at a person it can sound like a lecture. 〜たほうがいい is gentler advice. Laws and fixed rules take なければならない instead.",
      "Don't use it for \"should\" in the sense of \"I expect\": 彼はもう着いているはずだ, he should be there by now.",
    ],
    match: { before: [verb], blank: [aux("べし", "べき")], after: [any(aux("だ", "だ"), aux("だ", "だっ"), aux("です"))] },
    choices: ["つもり", "ところ", "わけ"],
    en: /\b(should|ought)\b/i,
    prefer: [165787, 148870, 5132374, 2121377, 9032154, 5037481, 122856, 2054953],
    skip: [235242],
  },
  {
    slug: "beki-dewa-nai",
    title: "〜べきではない",
    meaning: "should not, ought not to",
    formation: ["Verb (dictionary form) + べきではない", "する → するべきではない or すべきではない"],
    explanation: [
      "This is the negative of べきだ: it isn't right to do it. 人のせいにするべきではない, you shouldn't blame others.",
      "The verb stays positive, and the \"not\" comes after べき. You can't say 言わないべきだ; say 言うべきではない. For something already done, use べきではなかった: 言うべきではなかった, I shouldn't have said it.",
    ],
    notes: ["べきじゃない is the spoken form. 〜ないほうがいい is softer, a suggestion rather than a judgement."],
    accept: { べきではない: ["べきじゃない"], べきではありません: ["べきじゃありません", "べきではないです", "べきじゃないです"], べきではなかった: ["べきじゃなかった"] },
    match: withNai([verb], [aux("べし", "べき"), ...deWa]),
    choices: inflected({
      plain: ["べきだ", "ほうがいい", "しかない"],
      past: ["べきだった", "ほうがよかった", "しかなかった"],
      polite: ["べきです", "ほうがいいです", "しかありません"],
    }),
    en: /\b(should|ought)/i,
    prefer: [10153700, 204231, 144406, 217439, 2129970, 8973328, 204405, 4067809],
    skip: [138593, 235242, 3385226, 1869125, 124027],
  },
  {
    slug: "koto-da-advice",
    title: "〜ことだ",
    meaning: "(advice) you should; the thing to do is",
    formation: ["Verb (dictionary form) + ことだ", "Verb (ない-form) + ことだ"],
    explanation: [
      "At the end of a sentence, ことだ can mean \"the thing to do is …\". The speaker gives their own firm advice about what matters most: 上手になりたければ、毎日練習することだ, if you want to get good, practise every day.",
      "The advice often follows a goal, with 〜たいなら or 〜たければ (if you want to). With ない it tells someone what to avoid: 無理をしないことだ, don't overdo it.",
    ],
    notes: [
      "It's what a teacher, a doctor or an older friend says. Don't use it to someone above you, or about your own plans.",
      "Not every ことだ is advice. In 趣味は本を読むことだ (my hobby is reading), こと only turns the verb into a noun.",
      "ものだ after a verb states what people in general do or ought to do; ことだ is advice for this person, now.",
    ],
    match: { before: [any(all(verb, dictionaryForm), nai)], blank: [koto, any(aux("だ", "だ"), aux("です", "です"))] },
    choices: inflected({ plain: ["つもりだ", "ようだ", "ところだ"], polite: ["つもりです", "ようです", "ところです"] }),
    en: /^(do not|don['’]t|keep|relax)\b|\byou should(n['’]t)? /i,
    require: (toks) => /なら|たければ/.test(textOf(toks)),
    prefer: [173172, 189267, 786463, 684634, 236888, 1234658],
    skip: [175151, 1116712, 163021],
  },
  {
    slug: "koto-wa-nai",
    title: "〜ことはない",
    meaning: "there's no need to",
    formation: ["Verb (dictionary form) + ことはない"],
    explanation: [
      "Used to reassure or advise someone, ことはない says an action isn't called for: 心配することはない, there's no need to worry. It's the counterpart of the advice 〜ことだ.",
      "It often comes with そんなに (so much) or わざわざ (going to the trouble): わざわざ行くことはない, there's no need to go all that way.",
    ],
    notes: [
      "The same words can also mean \"it never happens\": 雪が降ることはない, it never snows. Context decides. With the past, 行ったことはない means \"I have never been\".",
      "なくてもいい just says something isn't required. ことはない adds the speaker's opinion that you'd be wrong to bother.",
    ],
    accept: { ことはない: ["必要[ひつよう]はない"], ことはありません: ["必要[ひつよう]はありません"] },
    match: withNai([all(verb, dictionaryForm)], [koto, word("は")]),
    choices: inflected({
      plain: ["べきだ", "しかない", "ことがある"],
      past: ["べきだった", "しかなかった", "ことがあった"],
      polite: ["べきです", "しかありません", "ことがあります"],
    }),
    en: /\bno need\b|\b(don['’]t|doesn['’]t|needn['’]t) (have|need) to\b|\bno cause for\b/i,
    prefer: [204310, 149736, 149883, 2030678, 226982, 149588, 191959, 80032],
  },
  {
    slug: "mono-da",
    title: "〜ものだ",
    meaning: "it's natural that, that's how things are; used to (after た)",
    formation: [
      "Verb (dictionary form / ない-form) + ものだ (general truth)",
      "い-adjective / な-adjective + な + ものだ (general truth)",
      "Verb (た-form) + ものだ (used to)",
    ],
    explanation: [
      "After a present form, ものだ states how things naturally are, or how people ought to behave: 時間がたてば忘れるものだ, with time, people forget.",
      "After た, it looks back fondly on something you did again and again: 子供のころ、よくこの川で泳いだものだ, I used to swim in this river as a child. よく (often) or 昔 (long ago) usually shows this meaning.",
    ],
    notes: [
      "In speech it becomes もんだ. The た version is for repeated habits, not for one-time events.",
      "ことだ gives one person advice; ものだ talks about people or things in general. Both differ from an ordinary もの meaning \"thing\", as in これは母が作ったものだ (this is something my mother made).",
    ],
    accept: { ものだ: ["もんだ"], ものです: ["もんです"] },
    match: { before: [any(ta, dictionaryForm, nai, pos("形容詞", "自立"))], blank: [word("もの"), any(aux("だ", "だ"), aux("です", "です"))] },
    choices: inflected({ plain: ["つもりだ", "ところだ", "ばかりだ"], polite: ["つもりです", "ところです", "ばかりです"] }),
    en: /\bused to (?!be able)|\bwould (often|sometimes)\b/i,
    prefer: [168620, 144542, 142394, 168864, 140705, 145350, 231328, 11992124],
  },
  {
    slug: "verb-shika-nai",
    title: "〜しかない",
    meaning: "have no choice but to, can only",
    formation: ["Verb (dictionary form) + しかない"],
    explanation: [
      "しか〜ない means \"nothing but\". Straight after a verb, it says that this action is the only option left: 歩くしかない, there's nothing for it but to walk.",
      "It can sound resigned (諦めるしかない, all I can do is give up) or determined (やるしかない, we just have to do it).",
    ],
    notes: [
      "After a noun, しかない keeps its basic meaning \"there is only\": 千円しかない, I only have a thousand yen.",
      "なければならない is about duty. しかない is about having run out of other options. ほかない means the same as しかない but is more formal.",
    ],
    accept: { しかない: ["ほかない", "ほかはない", "よりほかない"], しかなかった: ["ほかなかった", "ほかはなかった", "よりほかなかった"] },
    match: withNai([all(verb, dictionaryForm)], [word("しか")]),
    choices: noChoiceOptions,
    prefer: [180138, 166362, 8617382, 11752934, 149154, 10638045, 11359458, 5748466],
    readings: { 166362: { 開く: "あく" } },
    skip: [4780839, 8608871, 173268],
  },
  {
    slug: "hoka-nai",
    title: "〜ほかない",
    meaning: "have no other option than to",
    formation: ["Verb (dictionary form) + ほかない", "Verb (dictionary form) + より + ほかない"],
    explanation: [
      "ほか means \"other\", so the sentence says there is no other way: 待つほかない, there is nothing to do but wait. The speaker usually isn't happy about it.",
      "Adding より (than) spells out the comparison: 待つよりほかない, there is no option other than waiting. You'll also meet ほかはない and ほか仕方がない with the same meaning.",
    ],
    notes: ["It means the same as しかない, but it's stiffer and more common in writing. In everyday talk, use しかない. It can be written with kanji: 他ない."],
    accept: {
      ほかない: ["しかない", "ほかはない"],
      ほかなかった: ["しかなかった", "ほかはなかった"],
      他ない: ["しかない", "ほかはない"],
      166453: ["ほかはなかった"],
      176417: ["ほかはなかった"],
      97284: ["ほかはない"],
    },
    match: withNai([any(all(verb, dictionaryForm), particle("より"))], [word("ほか", "他")]),
    choices: noChoiceOptions,
    prefer: [5020950, 10774572, 87350, 166453, 224935, 176417, 97284, 11733931],
    skip: [11800985, 390031, 141950],
  },
  {
    slug: "you-ga-nai",
    title: "〜ようがない",
    meaning: "there's no way to, it's impossible to",
    formation: ["Verb stem (before ます) + ようがない", "Noun + の + しようがない (for する verbs)"],
    explanation: [
      "よう after a verb stem means \"way of doing\", so ようがない says no method exists: 電話番号を知らないので、連絡のしようがない, I don't know the number, so there's no way to contact them.",
      "Even if you wanted to, you couldn't, because there are no means. With する verbs, put の after the noun: 説明のしようがない, there's no way to explain it.",
    ],
    notes: [
      "も can replace が for emphasis: 直しようもない, there's no way at all to fix it. A set phrase from the same pattern is どうしようもない, it can't be helped.",
      "Don't confuse it with わけがない, which denies that something is true. ようがない denies that there is a way to do it.",
    ],
    accept: { ようがない: ["ようもない"], 言いようがない: ["言[い]いようもない"], しようがない: ["しようもない"], しようがありません: ["しようもありません"] },
    match: [
      ...withNai([], [all(pos("名詞"), (t) => /よう$/.test(t.s) && t.d1 !== "非自立"), particle("が")]),
      { before: [particle("の")], blank: [word("しようが"), nai] },
    ],
    // 言いよう and しよう are single words, so the verb's stem is part of the blank there.
    choices: (answer) => {
      const verbStem = answer[0].s.replace(/ようが?$/, "");
      const endings = isPolite(answer) ? ["たくありません", "やすいです", "そうもありません"] : ["たくない", "やすい", "そうもない"];
      return endings.map((e) => verbStem + e);
    },
    prefer: [9203467, 187759, 211824, 217587, 11206647, 10901653, 10608224, 116346],
    skip: [198292, 3399539, 10202885, 161783, 219901],
  },
  {
    slug: "koto-ni-natte-iru",
    title: "〜ことになっている",
    meaning: "be supposed to, be arranged, be the rule",
    formation: ["Verb (dictionary form / ない-form) + ことになっている"],
    explanation: [
      "ことになる says something gets decided. ことになっている says that the decision still stands, so it describes plans, rules and customs: 三時に会うことになっている, we're supposed to meet at three.",
      "It's the natural way to explain rules without sounding as if you made them: ここでは靴を脱ぐことになっています, here people take their shoes off.",
    ],
    notes: [
      "The decision comes from outside: a school, a company, an agreement. If it's a rule you set for yourself, use ことにしている.",
      "ことになっていた often hints that things didn't go as arranged: 彼も来ることになっていた, he was supposed to come too.",
    ],
    match: teIru.map((end) => ({ before: [any(dictionaryForm, nai)], blank: [koto, particle("に"), word("なっ"), ...end] })),
    choices: inflected({
      plain: ["ことがある", "ことはない", "わけがない"],
      past: ["ことがあった", "ことはなかった", "わけがなかった"],
      polite: ["ことがあります", "ことはありません", "わけがありません"],
    }),
    en: /\b(supposed|due|scheduled|(am|are|is|was|were) to)\b/i,
    prefer: [2107017, 3465073, 88373, 166667, 212766, 224526, 185339, 84573],
    skip: [3460711],
  },
  {
    slug: "koto-ni-shite-iru",
    title: "〜ことにしている",
    meaning: "make it a rule to, make a point of",
    formation: ["Verb (dictionary form / ない-form) + ことにしている"],
    explanation: [
      "ことにする is \"decide to\". ことにしている means you decided some time ago and have kept to it ever since, so it's a personal rule: 毎朝走ることにしている, I make it a rule to run every morning.",
      "With ない, it's something you never let yourself do: 夜はコーヒーを飲まないことにしている, I make a point of not drinking coffee at night.",
    ],
    notes: [
      "You need a decision behind it. Habits you never chose, such as snoring or waking up early by nature, just take 〜ている.",
      "ことになっている is a rule set by others. ようにしている means you try to do it, though you may not always manage.",
    ],
    match: teIru.map((end) => ({ before: [any(dictionaryForm, nai)], blank: [koto, particle("に"), word("し"), ...end] })),
    choices: inflected({
      plain: ["ことがある", "わけがない", "ところだ"],
      past: ["ことがあった", "わけがなかった", "ところだった"],
      polite: ["ことがあります", "わけがありません", "ところです"],
    }),
    en: /\b(rule|point of|point to|habit)\b/i,
    prefer: [152745, 157346, 155773, 124482, 84406, 173229, 152703, 87874],
    skip: [179542, 152558],
  },
  {
    slug: "you-ni-shite-iru",
    title: "〜ようにしている",
    meaning: "make an effort to (regularly), try to",
    formation: ["Verb (dictionary form / ない-form) + ようにしている"],
    explanation: [
      "ようにする is \"make sure to, try to\". In the ている form it becomes an ongoing effort: 野菜を食べるようにしている, I try to eat vegetables.",
      "It leaves room for the odd failure. You keep the goal in mind and usually manage it. With ない, you try to avoid something: 甘い物を食べないようにしている, I try not to eat sweet things.",
    ],
    notes: [
      "ことにしている is firmer: a rule you've set and keep. ようにしている is the effort itself.",
      "Compare ようになっている, which describes a result or how something is set up, not an effort you're making.",
    ],
    match: teIru.map((end) => ({ before: [any(all(verb, dictionaryForm), nai)], blank: [word("よう"), particle("に"), word("し"), ...end] })),
    choices: inflected({
      plain: ["ことがある", "つもりはない", "ところだ"],
      past: ["ことがあった", "つもりはなかった", "ところだった"],
      polite: ["ことがあります", "つもりはありません", "ところです"],
    }),
    en: /\b(try|tries|trying|make|makes) /i,
    prefer: [2045892, 2904761, 11767989, 4898358, 152530, 907554, 9084839, 10760338],
    skip: [83135, 167231, 169195, 113914],
  },
  {
    slug: "te-mo-kamawanai",
    title: "〜てもかまわない",
    meaning: "don't mind if, it's all right to",
    formation: ["Verb (て-form) + もかまわない", "Verb (ない-form without い) + くてもかまわない (needn't)", "Noun / な-adjective + でもかまわない"],
    explanation: [
      "かまう is \"to mind, to care about\", so てもかまわない means that you don't mind: ここに座ってもかまいません, you may sit here.",
      "As a question it asks for permission: 窓を開けてもかまいませんか, do you mind if I open the window? With なくても it says something isn't necessary: 急がなくてもかまわない, you don't have to hurry.",
    ],
    notes: [
      "It means almost the same as てもいい, but sounds a little more formal and stresses \"it's no problem for me\". It's often written 構わない.",
      "When you answer such a question, はい、どうぞ gives permission. English \"No, I don't mind\" doesn't translate word for word.",
    ],
    accept: { ても構いません: ["てもいいです", "ても大丈夫[だいじょうぶ]です"], てもかまいません: ["てもいいです", "ても大丈夫[だいじょうぶ]です"], てもかまわない: ["てもいい"] },
    match: [
      { before: [any(verb, pos("助動詞"))], blank: [te, word("も"), word("かまわ", "構わ"), nai] },
      { before: [any(verb, pos("助動詞"))], blank: [te, word("も"), word("かまい", "構い"), aux("ます", "ませ"), aux("ん")] },
    ],
    // てはいけませんか can also ask for permission, so questions get other options.
    choices: (answer, sentence) => {
      const question = /か[。？?]?$|[？?]$/.test(textOf(sentence));
      if (isPolite(answer)) return question ? ["{te}ほしいです", "{te}しまいました", "{te}ばかりいます"] : ["{te}はいけません", "{te}ほしくありません", "{te}ばかりいます"];
      return question ? ["{te}ほしい", "{te}しまった", "{te}ばかりいる"] : ["{te}はいけない", "{te}ほしくない", "{te}ばかりいる"];
    },
    en: /\b(mind|may|can|care|OK|matter)\b/i,
    prefer: [10300228, 192597, 1166624, 172902, 157471, 146802, 228602, 83344],
    skip: [12461912, 159343],
  },
  {
    slug: "ba-yokatta",
    title: "〜ばよかった",
    meaning: "should have, I wish I had",
    formation: ["Verb (ば-form) + よかった", "Verb (ない-form without い) + ければよかった (shouldn't have)", "〜ばよかった + のに (stronger regret or blame)"],
    explanation: [
      "Word for word it's \"it would have been good if …\". You say it when it's too late: 傘を持ってくればよかった, I should have brought an umbrella.",
      "For something you regret doing, use なければよかった: 言わなければよかった, I wish I hadn't said it. With のに at the end it's often about someone else: 電話してくれればよかったのに, you should have called me.",
    ],
    notes: [
      "〜たらよかった is used in the same way. ておけばよかった (see 〜ておく) is very common for things you should have done in advance.",
      "べきだった says it was your duty and you failed. ばよかった is personal regret, with less blame.",
    ],
    match: { before: [any(verb, aux("ない"))], blank: [particle("ば"), word("よかっ", "良かっ"), aux("た", "た")] },
    choices: ["ばいい", "ばならない", "ばいけない"],
    en: /\b(should(n['’]t|['’]ve)?|wish|ought)\b/i,
    prefer: [13478852, 229578, 12599048, 177239, 2868984, 231477, 193247, 212230],
    skip: [3567585, 2708977, 177511, 8767779],
  },
  {
    slug: "to-ii-hope",
    title: "〜といい / 〜たらいい",
    meaning: "I hope; it would be good if",
    formation: ["Verb / い-adjective (present plain form) + といい", "Noun / な-adjective + だ + といい", "Verb / adjective / noun (plain past form) + らいい"],
    explanation: [
      "\"If …, it's good\" is how Japanese says \"I hope\". 明日晴れるといいですね, I hope it's sunny tomorrow. The sentence usually ends softly, with な, ね, けど or が.",
      "〜たらいい works too. With のに at the end, the wish is unlikely or already not true: 休みがもっと長かったらいいのに, I wish the holidays were longer.",
    ],
    notes: [
      "It's for things you can't control yourself. For what you want to do, use 〜たい.",
      "Without that soft ending, といい can be advice: 早く寝るといいですよ, you'd do well to go to bed early. After a question word, たらいい asks what to do: どうしたらいいですか, what should I do?",
    ],
    match: [
      { before: [any(dictionaryForm, nai, pos("形容詞", "自立"))], blank: [particle("と"), word("いい")] },
      { before: [any(verb, aux("だ"))], blank: [aux("た", "たら"), word("いい")] },
    ],
    choices: (answer) => {
      const past = answer[0].s === "たら" ? "た" : "";
      return ["らしい", "かもしれない", "はずがない"].map((c) => past + c);
    },
    en: /\b(hope|wish)\b/i,
    prefer: [80653, 226638, 8574105, 125807, 10619355, 8956523, 193347, 10365237],
  },
  {
    slug: "tokoro-datta",
    title: "〜ところだった",
    meaning: "nearly, almost did (but didn't)",
    formation: ["Verb (dictionary form) + ところだった", "もう少しで / 危うく + Verb (dictionary form) + ところだった"],
    explanation: [
      "ところ marks a point in time: just before something happens. In the past, ところだった says you were right at that point, but it didn't happen: 電車に遅れるところだった, I almost missed the train.",
      "It's usually about something bad that you just escaped. もう少しで (a little more and) and 危うく (narrowly) make the near miss clear.",
    ],
    notes: [
      "With ちょうど and an ordinary action, it's simply \"was about to\": ちょうど出かけるところだった, I was just about to go out.",
      "Watch the form before it. 忘れるところだった, I nearly forgot. 食べたところだった, I had just eaten.",
    ],
    match: { before: [all(verb, dictionaryForm)], blank: [word("ところ"), any(aux("だ", "だっ"), aux("です", "でし")), aux("た", "た")] },
    choices: inflected({
      plain: ["つもりだった", "はずだった", "ことにした"],
      politePast: ["つもりでした", "はずでした", "ことにしました"],
      past: ["つもりだった", "はずだった", "ことにした"],
    }),
    en: /\b(almost|nearly|narrowly)\b/i,
    prefer: [124805, 91374, 12440001, 1167003, 158748, 12593236, 155189, 10250376],
  },
  {
    slug: "hodo",
    title: "〜ほど (to the extent)",
    meaning: "so … that; to the point of; about (with a number)",
    formation: ["Verb (dictionary form / ない-form) + ほど", "い-adjective / な-adjective + な + ほど", "Number + counter + ほど (about)"],
    explanation: [
      "ほど shows how far something goes by giving a vivid example of the degree: 歩けないほど疲れた, I was so tired I couldn't walk. The degree comes first in Japanese, and what it describes comes after.",
      "After a number it means \"about\": 一週間ほど, about a week. It's a little more formal than くらい.",
    ],
    notes: [
      "くらい can also show degree, but it suits mild or everyday examples as well. ほど tends to describe a high degree.",
      "ほど has other patterns: AはBほど〜ない (A is not as … as B) and 〜ば〜ほど (the more … the more).",
    ],
    accept: { ほど: ["くらい", "ぐらい"] },
    match: [
      { before: [nai], blank: [word("ほど", "程")] },
      { before: [any(all(verb, dictionaryForm), pos("形容詞", "自立"))], blank: [word("ほど", "程")] },
      { before: [all(pos("名詞", "接尾"), not(word("さ")))], blank: [word("ほど", "程")] },
    ],
    choices: ["より", "しか", "ので"],
    en: /\bso\b.*\b(that|can|can['’]t|could|couldn['’]t)\b|\babout\b/i,
    require: (toks) => !/ば[^、]*ほど|言っていいほど|ほど.*(ない|ません)/.test(textOf(toks)),
    prefer: [11582389, 14079850, 10610817, 13179882, 3597446, 11455476, 101597, 176508],
    skip: [11512862, 10334987],
  },
];
