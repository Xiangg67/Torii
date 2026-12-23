import { all, any, aux, base, not, noun, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, textOf, type GrammarSource } from "../source";

const ba = particle("ば", "接続助詞");
const conditional: Pred = (t) => t.form === "仮定形";
const plainEnding: Pred = any(dictionaryForm, (t) => t.pos === "形容詞" && t.form === "基本形");
const has = (pattern: RegExp) => (toks: Tok[]) => pattern.test(textOf(toks));

/** Wrong ways to finish the first half of 〜も〜ば〜も: none of them can line up two facts. */
function moBaMoChoices(answer: Tok[]): string[] {
  const start = textOf(answer.slice(0, -2)) + answer[answer.length - 2].base;
  return [`${start}より`, `${start}ほど`, `${start}まで`];
}

export const points: GrammarSource[] = [
  {
    slug: "kurai-extent",
    title: "〜くらい (to the extent)",
    meaning: "so … that; to the point of; at least",
    formation: ["Verb (plain form) + くらい", "Verb stem + たい + くらい", "い-adjective + くらい / な-adjective + な + くらい", "Noun + くらい (at least)"],
    explanation: [
      "You know くらい as \"about\" with numbers. After a clause it measures degree instead: the clause gives an example of how strong something is. 歩けないくらい疲れた means \"I was so tired I couldn't walk\". Notice the order: the result comes first, then くらい, then the thing being measured.",
      "After a noun, くらい can also mark something as the bare minimum: 名前くらい書いてください, \"At least write your name\". The speaker feels it's a small thing to ask or expect.",
    ],
    notes: [
      "For degree, 〜ほど means nearly the same and sounds a little more formal. For \"at least\", only くらい works.",
      "ぐらい is the same word. Both spellings are common.",
    ],
    accept: { くらい: ["ぐらい", "ほど"], 146758: ["ぐらい"], 2999226: ["ぐらい"] },
    match: { before: [any(plainEnding, aux("だ", "な"), word("こと", "一言", "」"))], blank: [particle("くらい", "副助詞")], after: [not(word("なら", "の"))] },
    choices: ["ばかり", "ために", "ところ"],
    en: /\b(so|too|such|enough|at least|incredibly)\b/i,
    prefer: [10459321, 11175591, 146758, 12593702, 2999226, 1157335, 220806, 219155],
  },
  {
    slug: "hodo-wa-nai",
    title: "〜ほど〜はない",
    meaning: "nothing is as … as; … is the most …",
    formation: ["Noun + ほど + … + ものはない / ことはない", "Noun + ほど + … + 人はいない", "Verb (dictionary form) + ことほど + … + ことはない"],
    explanation: [
      "This pattern says that something is the most of its kind by denying that anything matches it. 母の料理ほどおいしいものはない is \"Nothing is as delicious as my mother's cooking\".",
      "The noun before はない shows what is being compared: もの for things, こと for actions and situations, 人 for people (with いない), or an ordinary noun such as 国.",
    ],
    notes: [
      "It expresses the speaker's opinion or strong feeling. For a plain fact, such as which mountain is the highest, 一番 is the natural choice.",
      "Don't confuse it with A は B ほど〜ない (A isn't as … as B), which only compares two things.",
    ],
    accept: { ほど: ["くらい", "ぐらい"] },
    match: { blank: [particle("ほど", "副助詞")] },
    require: has(/(もの|物|こと|事|人|国)は(い?ない|ありません|いません)/),
    choices: ["だけ", "ばかり", "まで"],
    en: /\b(nothing|no one|nobody|no other)\b/i,
    prefer: [83536, 178993, 150565, 122382, 2668397, 126236, 79391, 3055196],
  },
  {
    slug: "ba-hodo",
    title: "〜ば〜ほど",
    meaning: "the more … the more …",
    formation: ["Verb ば-form + same verb (dictionary form) + ほど", "い-adjective stem + ければ + same い-adjective + ほど", "な-adjective + なら(ば) + same な-adjective + な + ほど"],
    explanation: [
      "Say the word twice, first in the ば-form and then in the plain form with ほど, and you get \"the more …\". The second half says what changes along with it: 読めば読むほど好きになる, \"The more I read it, the more I like it\".",
      "With する verbs, only する is repeated: 練習すればするほど. The set phrase 早ければ早いほどいい means \"the sooner, the better\".",
    ],
    notes: ["The first part is sometimes dropped, leaving just the plain form with ほど: 読むほど好きになる."],
    match: { before: [conditional, ba, plainEnding], blank: [particle("ほど", "副助詞")] },
    choices: ["くらい", "ばかり", "まで"],
    prefer: [3156108, 8937899, 10529491, 11045144, 10805479, 10020081, 126343, 173234],
  },
  {
    slug: "sae",
    title: "〜さえ",
    meaning: "even",
    formation: ["Noun + さえ (replaces は, が or を)", "Noun + particle + さえ", "Noun + でさえ (often for the subject)", "Verb stem + さえ + しない"],
    explanation: [
      "さえ picks out an extreme example and lets the listener draw the conclusion. ひらがなさえ読めない, \"(He) can't even read hiragana\", tells you that kanji are out of the question.",
      "It takes the place of は, が and を, but follows other particles: 家族にさえ言わなかった, \"I didn't even tell my family\". When the extreme example is the one doing something, でさえ is common: 子供でさえ知っている, \"Even a child knows\".",
    ],
    notes: [
      "さえ is stronger and more bookish than も, which is often enough in conversation.",
      "さえも means the same as さえ, with a little extra weight.",
    ],
    accept: { さえ: ["すら"] },
    match: { blank: [particle("さえ", "係助詞")] },
    require: (toks) => !toks.some((t) => t.s === "ば" || t.s === "たら" || t.s === "なら"),
    choices: ["しか", "だけ", "ばかり"],
    en: /\beven\b/i,
    prefer: [1413063, 141762, 11675241, 7928600, 123363, 10135784, 11700127, 10317754],
  },
  {
    slug: "sae-ba",
    title: "〜さえ〜ば",
    meaning: "as long as; if only; all you need is",
    formation: ["Noun + さえ + ば-form (さえあれば, さえよければ)", "Verb stem + さえ + すれば", "Verb て-form + さえ + いれば", "い-adjective stem + く + さえ + あれば / な-adjective + で + さえ + あれば"],
    explanation: [
      "Put さえ in the condition of a ば sentence and it stops meaning \"even\". It now says that this one condition is enough and nothing else matters: お金さえあれば買える, \"As long as I have the money, I can buy it\".",
      "To put the condition on an action, use the verb stem with さえすれば: 薬を飲みさえすれば治る, \"If you just take the medicine, you'll get better\". Ending with いい gives \"all you have to do is …\", and ending with のに gives a wish, \"if only …\".",
    ],
    notes: ["たら and なら can appear instead of ば, but ば is the most common partner."],
    match: { blank: [particle("さえ", "係助詞"), all(conditional, base("ある", "する", "いる", "ない", "よい", "良い")), ba] },
    // All ungrammatical: "even" and negative forms would only be ruled out by the English.
    choices: (answer) => [`しか${textOf(answer.slice(1))}`, `さえ${answer[1].base}ほど`, `さえ${answer[1].base}まで`],
    prefer: [12453472, 126866, 233898, 11609766, 177667, 8602044, 142520, 189183],
  },
  {
    slug: "koso",
    title: "〜こそ",
    meaning: "precisely; it is … that; this time for sure",
    formation: ["Noun + こそ (often replaces は or が)", "Noun + particle + こそ", "Clause + からこそ (precisely because)"],
    explanation: [
      "こそ puts a spotlight on the word before it: this one, and not some other. 健康こそ一番大切だ is \"Health is what matters most\". After a time word it often shows determination, after earlier failures: 今年こそ合格したい, \"This year I really want to pass\".",
      "After から, it stresses the reason: 好きだからこそ心配する, \"It's precisely because I like you that I worry\". You also hear こそ in the polite reply こちらこそ, which returns thanks, an apology or a greeting: \"No, it's I who should say that\".",
    ],
    notes: ["だけ says \"only this\" and rules everything else out. こそ says \"this above all\", so it praises or stresses more than it limits."],
    match: { blank: [particle("こそ", "係助詞")] },
    choices: ["しか", "さえ", "ほど"],
    prefer: [218817, 172857, 10891223, 9451659, 11021619, 10990138, 119305, 172196],
  },
  {
    slug: "nanka",
    title: "〜なんか / 〜なんて",
    meaning: "things like, the likes of (belittling); to think that …",
    formation: ["Noun + なんか / なんて", "Noun + なんか + particle (なんかに, なんかと, なんかより)", "Clause (plain form) + なんて"],
    explanation: [
      "Both words make light of what comes before them. テレビなんか見ない is \"I don't watch TV or anything like that\", with the feeling that it isn't worth it. Used about yourself, it sounds modest: 私なんか, \"someone like me\". A negative or a dismissive comment often follows.",
      "They aren't always interchangeable. Only なんか can be followed by a particle such as に or と. Only なんて can follow a whole clause, where it shows surprise or disbelief: 彼が医者だなんて信じられない, \"I can't believe he's a doctor\".",
    ],
    notes: [
      "Both are casual. Said about another person, they can easily be insulting.",
      "Don't mix these up with なんか at the start of a sentence (\"somehow\", \"kind of\") or with なんて before an adjective (\"what a …!\").",
    ],
    accept: { なんか: ["など", "なんて"], なんて: ["とは"], 9506263: ["など"], 9779382: [] },
    match: [
      { before: [any(noun, pos("名詞", "非自立"), (t) => t.form === "連用テ接続")], blank: [particle("なんか", "副助詞")] },
      { before: [plainEnding], blank: [particle("なんて", "副助詞")] },
    ],
    choices: (answer) => (answer[0].s === "なんか" ? ["しか", "ずつ", "ほど"] : ["ほど", "ように", "ために"]),
    en: /\b(believe|know|like|any)\b/i,
    prefer: [10181627, 2720070, 9926799, 4064892, 9506263, 175283, 9779382, 2852974],
    readings: { 9926799: { 夜中: "よなか" } },
  },
  {
    slug: "dake-de-naku",
    title: "〜だけでなく",
    meaning: "not only … but also",
    formation: ["Noun + だけでなく", "Verb / い-adjective (plain form) + だけでなく", "な-adjective + な + だけでなく", "Noun + である + だけでなく"],
    explanation: [
      "だけ is \"only\", and でなく is the connecting form of ではない, so the whole thing is \"not only\". The second half adds something more, and the added item normally takes も: 肉だけでなく魚も食べる, \"I eat not only meat but fish too\".",
      "It works with single nouns and with whole descriptions: この店は安いだけでなく、おいしい, \"This place isn't just cheap, it's good\".",
    ],
    notes: ["だけではなく means the same, and both suit speech and writing. だけじゃなく is the casual version."],
    accept: { だけでなく: ["だけではなく", "だけじゃなく", "ばかりでなく", "ばかりか", "のみならず"], 88486: ["だけではなく", "だけじゃなく", "ばかりでなく", "ばかりか"] },
    match: { blank: [particle("だけ", "副助詞"), aux("だ", "で"), base("ない")] },
    choices: ["だけでも", "だけでは", "だけしか"],
    en: /\b(not only|as well as|not just)\b/i,
    prefer: [144947, 222721, 178827, 88486, 200195, 214352, 108891, 163831],
  },
  {
    slug: "bakari-de-naku",
    title: "〜ばかりでなく",
    meaning: "not only … but also (more formal)",
    formation: ["Noun + ばかりでなく", "Verb / い-adjective (plain form) + ばかりでなく", "な-adjective + な + ばかりでなく", "Noun + である + ばかりでなく"],
    explanation: [
      "This does the same job as だけでなく: the first half is taken as given, and the second adds to it, usually with も. 日本ばかりでなく外国でも人気がある, \"It's popular not only in Japan but abroad as well\".",
      "The difference is tone. ばかりでなく is more formal and is common in writing and speeches. In everyday talk, people mostly choose だけでなく or だけじゃなく.",
    ],
    notes: ["Alone, ばかり means \"nothing but\", often as a complaint (ゲームばかりしている). That complaining tone disappears in ばかりでなく."],
    accept: { ばかりでなく: ["ばかりではなく", "ばかりか", "だけでなく", "だけではなく", "だけじゃなく", "のみならず"], 93718: ["ばかりではなく", "ばかりか", "だけでなく", "だけではなく", "だけじゃなく"] },
    match: { blank: [particle("ばかり", "副助詞"), aux("だ", "で"), base("ない")], after: [(t) => t.s !== "。"] },
    choices: ["ばかりに", "ばかりでは", "ばかりで"],
    en: /\b(not only|as well as|besides|in addition)\b/i,
    prefer: [109693, 86252, 93718, 104238, 102242, 104724, 114089, 198993],
    readings: { 198993: { 行っ: "いっ" } },
  },
  {
    slug: "wa-mochiron",
    title: "〜はもちろん",
    meaning: "not to mention; … of course, and also …",
    formation: ["Noun + はもちろん、 + … も", "Noun + particle + はもちろん", "Verb (dictionary form) + の / こと + はもちろん"],
    explanation: [
      "もちろん on its own is \"of course\". After は it says that the first item goes without saying, and then adds a second one with も: 大人はもちろん、子供も楽しめる, \"Children can enjoy it too, not to mention adults\".",
      "The obvious item always comes first. With a negative ending, the second item is the more basic one: 漢字はもちろん、ひらがなも読めない, \"He can't even read hiragana, let alone kanji\".",
    ],
    notes: [
      "だけでなく just adds one thing to another. はもちろん also claims that the first thing is too obvious to need saying.",
      "はもちろんのこと means the same as はもちろん.",
      "In 彼はもちろん来る, もちろん is simply the adverb \"of course\" (Of course he'll come). Look for the も that follows.",
    ],
    accept: { はもちろん: ["はもとより"], 104263: ["はもとより", "はおろか"], 102791: ["はもとより", "はおろか"] },
    match: { before: [any(noun, pos("名詞", "非自立"))], blank: [particle("は", "係助詞"), word("もちろん")] },
    require: has(/はもちろん.*も/),
    choices: ["のかわりに", "のせいで", "によって"],
    en: /\b(as well as|not to mention|let alone|say nothing of)\b/i,
    prefer: [3464849, 8892020, 184254, 104263, 225181, 102241, 117303, 102791],
    readings: { 225181: { 弾ける: "ひける" }, 114826: { 行っ: "いっ" } },
  },
  {
    slug: "mo-ba-mo",
    title: "〜も〜ば〜も",
    meaning: "both … and …; some … and others …",
    formation: ["Noun + も + Verb ば-form + Noun + も + Verb", "Noun + も + い-adjective stem + ければ + Noun + も + い-adjective", "Noun + も / でも + なければ + Noun + も / でも + ない (neither … nor)"],
    explanation: [
      "Here ば isn't a condition. It lines up two facts of the same kind, each marked with も: この店は味もよければ値段も安い, \"This place has good food and low prices too\".",
      "With いる and ある it gives contrasting groups: 泳げる人もいれば泳げない人もいる, \"Some people can swim and some can't\". With two negatives it means \"neither … nor\": 兄弟もいなければ親もいない, \"(He) has neither siblings nor parents\".",
    ],
    notes: ["〜も〜し〜も does the same job and is more common in conversation. The two halves should point the same way, or form a natural pair of opposites."],
    match: { blank: [any(particle("も", "係助詞"), particle("でも", "副助詞")), all(conditional, base("ある", "いる", "ない")), ba] },
    require: has(/も(いれ|あれ|なけれ)ば.*も/),
    choices: moBaMoChoices,
    en: /\b(some|others?|sometimes|neither|both|and)\b/i,
    prefer: [121996, 10359200, 147626, 86408, 227262, 11327929, 10153743, 150093],
    readings: { 11327929: { 金: "かね" }, 150093: { 罰: "ばつ" } },
  },
  {
    slug: "to-iu-yori",
    title: "〜というより",
    meaning: "rather than; more like",
    formation: ["Noun + というより", "Verb / い-adjective (plain form) + というより", "な-adjective + というより"],
    explanation: [
      "Use this to correct a description. The first word isn't quite wrong, but the second fits better: 寒いというより痛い, \"It's not so much cold as painful\".",
      "という shows that you're talking about the choice of words, not comparing two things. AよりB says B is more than A. AというよりB says B is a better name for it than A.",
    ],
    notes: ["むしろ (rather) often follows, and は or も can be added: というよりは, というよりも. The meaning stays the same."],
    accept: { というより: ["っていうより"] },
    match: { blank: [particle("と", "格助詞"), all(verb, base("いう")), particle("より", "格助詞")] },
    choices: ["というほど", "というために", "というまで"],
    en: /\b(more|rather|so much)\b/i,
    prefer: [208891, 2717277, 10572051, 172198, 153158, 196479, 215239, 10987987],
  },
  {
    slug: "tatoe-te-mo",
    title: "たとえ〜ても",
    meaning: "even if (for the sake of argument)",
    formation: ["たとえ + Verb て-form + も", "たとえ + い-adjective stem + くても", "たとえ + Noun / な-adjective + でも", "たとえ + plain form + としても"],
    explanation: [
      "〜ても already means \"even if\". たとえ at the front warns the listener that an extreme or imagined case is coming, and stresses that the result won't change: たとえ負けても後悔しない, \"Even if I lose, I won't regret it\".",
      "たとえ can't stand alone. It needs ても, でも or としても later in the sentence. The second half is often a firm decision, a duty or a strong belief.",
    ],
    notes: [
      "もし also goes with ても, but it's neutral. たとえ feels more determined.",
      "Don't mix it up with 例えば (for example).",
    ],
    match: { blank: [all(pos("副詞"), word("たとえ"))] },
    require: has(/(ても|でも)/),
    choices: ["まるで", "けっして", "どうか"],
    en: /\beven if\b/i,
    prefer: [203523, 203454, 92151, 203450, 203499, 203565, 203569, 4214960],
  },
  {
    slug: "ikura-te-mo",
    title: "いくら〜ても",
    meaning: "no matter how much; however much",
    formation: ["いくら + Verb て-form + も", "いくら + い-adjective stem + くても", "いくら + Noun / な-adjective + でも"],
    explanation: [
      "いくら asks \"how much\", and with ても it becomes \"however much\": いくら練習しても上手にならない, \"No matter how much I practise, I don't improve\". The second half says that the result stays the same in spite of the effort or degree.",
      "A useful set pattern is いくら〜ても〜すぎることはない, \"you can't … too much\": いくら気をつけても気をつけすぎることはない, \"You can't be too careful\".",
    ],
    notes: [
      "どんなに〜ても means almost the same. いくら often stresses repeated effort or amount, and どんなに the degree.",
      "いくらでも as one phrase means \"as much as you like\", and いくらか means \"some\".",
    ],
    accept: { いくら: ["どんなに"] },
    match: { blank: [word("いくら")], after: [not(word("か", "でも", "かかっ", "し", "も", "何"))] },
    require: has(/いくら.*(ても|でも)/),
    choices: ["どうして", "まるで", "だれ"],
    en: /\b(no matter|however|too|even if|search as)\b/i,
    prefer: [10100878, 6015, 168061, 11056627, 229152, 81650, 236706, 75563],
    readings: { 229152: { 年: "とし" } },
  },
  {
    slug: "kagiri",
    title: "〜限り",
    meaning: "as long as; as far as",
    formation: ["Verb (dictionary form or ている) + 限り", "Verb た-form + 限り (見た限り)", "Noun + である + 限り"],
    explanation: [
      "限り is a limit. With a state, it means the second half holds for as long as that state lasts: 日本にいる限り、日本語を使う, \"As long as I'm in Japan, I'll use Japanese\".",
      "With verbs of knowing, seeing or hearing, it limits what you can claim: 私の知る限り, \"as far as I know\"; 見た限り, \"from what I saw\". With できる, it means \"as much as possible\": できる限り急ぐ, \"I'll hurry as much as I can\".",
    ],
    notes: [
      "うちに also covers a stretch of time, but often with the idea of acting before things change. 限り just states the condition.",
      "では is often added to the \"as far as\" sense: 私の知る限りでは. 限り is usually written in kanji.",
    ],
    match: { before: [any(dictionaryForm, (t) => t.s === "た" || t.s === "に関する")], blank: [all(word("限り", "かぎり"), pos("名詞"))] },
    require: (toks) => !toks.some((t, i) => t.s === "限り" && toks[i - 1]?.s === "ない"),
    choices: ["ばかり", "とたん", "くせに"],
    en: /\bas (long|far|much) as\b/i,
    prefer: [142847, 177859, 163059, 175116, 202280, 11015728, 11488313, 164420],
    readings: { 11488313: { 辺: "へん" } },
  },
  {
    slug: "ippou-de",
    title: "〜一方で",
    meaning: "while; on the other hand",
    formation: ["Verb / い-adjective (plain form) + 一方(で)", "な-adjective + な / である + 一方(で)", "Noun + である + 一方(で)", "Sentence。一方(で)、 / その一方で、 + Sentence"],
    explanation: [
      "一方 is \"one side\". The pattern sets two sides of a matter next to each other. They may contrast, or simply both be true at once: 彼は教師として働く一方で、小説も書いている, \"While working as a teacher, he also writes novels\".",
      "It can also open a sentence, or follow その: 給料は安い。その一方で、休みは多い, \"The pay is low. On the other hand, there's plenty of holiday\". To list two sides explicitly, use 一方では…、他方では… (on one hand …, on the other …).",
    ],
    notes: [
      "It is neutral and slightly formal, common in news and reports. のに adds surprise or complaint, but 一方で just compares.",
      "Verb + 一方だ, with だ at the end, is a different pattern: \"keep …ing\", as in 増える一方だ.",
    ],
    match: [
      { before: [any(dictionaryForm, word("その"))], blank: [word("一方")], after: [not(word("だ", "です", "な", "の"))] },
      { blank: [all(pos("接続詞"), word("一方", "いっぽう"))] },
    ],
    choices: ["おかげ", "途中", "せい"],
    en: /\b(while|hand|however)\b/i,
    prefer: [210391, 195495, 94235, 76346, 161911, 190056, 190054, 215332],
  },
  {
    slug: "ni-suginai",
    title: "〜に過ぎない",
    meaning: "nothing more than; only; merely",
    formation: ["Noun + に過ぎない", "Verb (plain form, often た) + に過ぎない"],
    explanation: [
      "過ぎる is \"to go past\", so に過ぎない says that something doesn't go beyond this level. それは噂に過ぎない is \"That's nothing more than a rumour\". The speaker is playing it down: small, unimportant or not enough.",
      "It also goes with small numbers: 賛成したのは二人に過ぎなかった, \"Only two people agreed\". Words like ただ, ほんの and 単なる (just, a mere) often come earlier in the sentence.",
    ],
    notes: [
      "だけだ is the everyday way to say \"it's just …\". に過ぎない is more formal and more of a judgement.",
      "It's written both に過ぎない and にすぎない, and it conjugates like any ない ending: に過ぎません, に過ぎなかった.",
    ],
    accept: {
      12191536: ["でしかない"],
      11336722: ["でしかありません"],
      9529088: ["でしかなかった"],
      204220: ["でしかない"],
      4865224: ["でしかない"],
      9494739: ["でしかない"],
    },
    match: [
      { blank: [particle("に", "格助詞"), all(verb, base("過ぎる", "すぎる")), aux("ない", "ない")] },
      { blank: [particle("に", "格助詞"), all(verb, base("過ぎる", "すぎる")), aux("ない", "なかっ"), aux("た")] },
      { blank: [particle("に", "格助詞"), all(verb, base("過ぎる", "すぎる")), aux("ます", "ませ"), aux("ん")] },
    ],
    choices: (answer) => {
      const ending = textOf(answer.slice(2));
      if (ending === "ません") return ["に違いありません", "とは限りません", "ではありません"];
      return [`に違い${ending}`, `とは限ら${ending}`, `では${ending}`];
    },
    en: /\b(only|just|merely|nothing (more|but)|but|no more than)\b/i,
    prefer: [12191536, 11336722, 9529088, 204220, 89191, 10918752, 4865224, 9494739],
  },
  {
    slug: "ni-kagiru",
    title: "〜に限る",
    meaning: "nothing beats; is the best thing; limited to",
    formation: ["Noun + に限る", "Verb (dictionary form) + に限る", "Verb (ない-form) + に限る"],
    explanation: [
      "限る is \"to limit\". In opinions, に限る narrows all the choices down to one: 疲れた時は寝るに限る, \"When you're tired, the best thing is to sleep\". The situation usually comes first, marked with は.",
      "In rules and notices it keeps its literal sense, \"limited to\": 入場は会員に限ります, \"Entry is for members only\". Context makes it clear which one is meant.",
    ],
    notes: [
      "The \"nothing beats\" sense is always the speaker's personal view, so it isn't used for objective facts. 〜が一番だ is a plainer way to say it.",
      "とは限らない (not necessarily) comes from the same verb but is a separate pattern.",
    ],
    match: [
      { blank: [particle("に", "格助詞"), all(base("限る"), dictionaryForm)], after: [not(word("と"))] },
      { blank: [particle("に", "格助詞"), base("限る"), aux("ます", "ます")] },
    ],
    choices: (answer) =>
      textOf(answer).endsWith("ます") ? ["に過ぎません", "に違いありません", "に反します"] : ["に過ぎない", "に違いない", "に反する"],
    prefer: [10838419, 187212, 189566, 198349, 188977, 237184, 2741236, 12164665],
    readings: { 237184: { 方: "がた" } },
  },
  {
    slug: "nashi-de",
    title: "〜なしで",
    meaning: "without (a thing or person)",
    formation: ["Noun + なしで", "Noun + なしでは + negative (can't … without)"],
    explanation: [
      "なし is an old form of ない that works like a noun. Noun + なしで says you do something without that thing: 砂糖なしで飲む, \"drink it without sugar\".",
      "Add は and a negative, and it means that something is impossible without it: 辞書なしでは読めない, \"I can't read it without a dictionary\".",
    ],
    notes: [
      "For \"without doing\", use a verb with ないで: 朝ご飯を食べないで出かけた. なしで only follows nouns.",
      "なしに is also found, mostly in writing and in phrases such as 断りなしに (without permission).",
    ],
    accept: { なしで: ["なしに"] },
    match: { before: [noun], blank: [all(word("なし"), base("ない")), word("で")] },
    choices: ["だけで", "のために", "ばかりで"],
    en: /\bwithout\b/i,
    prefer: [10081827, 143797, 160676, 12018788, 1123542, 1067285, 2080684, 11713349],
  },
  {
    slug: "gachi",
    title: "〜がち",
    meaning: "tend to; be apt to (usually something bad)",
    formation: ["Verb stem + がちだ", "Noun + がちだ (病気がち, 留守がち and a few others)", "… + がちな + Noun"],
    explanation: [
      "がち says that something happens too easily or too often: 冬は運動不足になりがちだ, \"In winter we tend not to get enough exercise\". The tendency is nearly always an unwelcome one.",
      "The result behaves like a な-adjective: 忘れがちだ, 忘れがちな人, 忘れがちになる. With nouns it's limited to a small set, such as 病気がち (often ill) and 遠慮がち (reserved).",
    ],
    notes: ["っぽい describes the nature of a person or thing (忘れっぽい人, a forgetful person). がち describes how often something happens or how easily you slip into it, whatever your character is."],
    match: { blank: [all(word("がち"), pos("名詞", "接尾"))] },
    choices: ["たて", "ながら", "かけ"],
    en: /\b(tend\w*|apt|easy to|liable|inclined|often|a lot)\b/i,
    prefer: [85227, 90713, 11462757, 102184, 12003632, 1068561, 2275604, 101893],
  },
  {
    slug: "ppoi",
    title: "〜っぽい",
    meaning: "-ish; seems like; tends to",
    formation: ["Noun + っぽい", "Verb stem + っぽい (忘れっぽい, 怒りっぽい, 飽きっぽい)", "い-adjective stem + っぽい (安っぽい, 黒っぽい)"],
    explanation: [
      "っぽい says that something has the feel or quality of something else, like English \"-ish\": 水っぽいスープ, \"watery soup\"; 黒っぽい服, \"darkish clothes\". With a few verbs it describes a person's habit: 忘れっぽい, \"forgetful\".",
      "The result is an い-adjective: 子供っぽくない, 子供っぽかった. In casual speech, people add it to almost anything to mean \"looks like\": 雨っぽい, \"Looks like rain\".",
    ],
    notes: ["Compare らしい: 子供らしい is childlike in the good, typical way, while 子供っぽい is childish, often a criticism. っぽい is casual and often a little negative."],
    match: [
      { blank: [all(base("っぽい"), pos("形容詞", "接尾"), (t) => /っぽ(い|く|かっ)$/.test(t.s))] },
      // One word to the tokeniser, so the verb stem is blanked too.
      { blank: [base("忘れっぽい")] },
    ],
    choices: (answer) => {
      const [stem, ending] = answer[0].s.split("っぽ");
      return [`${stem}にく${ending}`, `${stem}た${ending}`, `${stem}づら${ending}`];
    },
    en: /\b(forgetful|\w+ish|dusty|like|looks?)\b/i,
    prefer: [5020194, 2694269, 11147314, 3710895, 144445, 11030180, 10970697, 11029748],
    // kuromoji reads 怒り as いかり.
    readings: Object.fromEntries(
      [9687345, 10970697, 93137, 232922, 215003, 225852, 169601, 182805, 101818, 106961, 124421].map((id) => [id, { 怒り: "おこり" }]),
    ),
  },
];
