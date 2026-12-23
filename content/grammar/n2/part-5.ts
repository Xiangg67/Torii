import { any, aux, base, END, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, ta, te, textOf, type GrammarSource } from "../source";

const comma = word("、");
const kagiri = word("限り", "かぎり");
const tokoro = word("ところ", "所");
const adjective: Pred = (t) => t.pos === "形容詞" && t.form === "基本形";
const na = aux("だ", "な");
const nai: Pred = (t) => t.base === "ない" && t.form === "基本形";
const showing = base("みせる", "見せる");

/** Wrong helper verbs after て, in the same form as the みせる in the answer. */
function helperVerbs(answer: Tok[]): string[] {
  const text = textOf(answer);
  if (/た$/.test(text)) return ["てほしかった", "てあった", "てもらった"];
  if (/ます$/.test(text)) return ["てほしいです", "てあります", "てもらいます"];
  return ["てほしい", "てある", "てもらう"];
}

export const points: GrammarSource[] = [
  {
    slug: "ni-kakawaru",
    title: "〜に関わる",
    meaning: "concerning; affecting (something that matters)",
    formation: ["Noun + に関わる + Noun", "Noun + に関わる (at the end of a sentence)"],
    explanation: [
      "Xに関わる says that something touches X closely enough to affect it. X is very often something you can't afford to lose: 命 (life), 生死 (life or death), 名誉 (honour), 信用 (trust). 会社の信用に関わる問題です means \"It's a problem that affects the company's reputation\".",
      "The verb also has a more neutral use, \"be involved in\" or \"have to do with\": 教育に関わる仕事 is work connected with education. Here the noun is a field or an activity, not something at risk.",
    ],
    notes: [
      "It's written 関わる, 係わる or just かかわる.",
      "Don't confuse it with 〜にかかわらず, \"regardless of\". That is a fixed negative form, and it means nearly the opposite.",
      "〜に関する is simply \"about\": 命に関する本 is a book about life, while 命に関わる病気 is an illness that could kill you.",
    ],
    match: { blank: [particle("に"), (t) => ["かかわる", "関わる", "係わる"].includes(t.base) && t.form === "基本形"] },
    choices: ["による", "にわたる", "に応じる"],
    prefer: [218476, 204821, 192762, 80753, 234726, 80760, 9107385, 3459019],
    skip: [74019, 210842],
  },
  {
    slug: "ba-koso",
    title: "〜ばこそ",
    meaning: "precisely because; only because",
    formation: ["Verb ば-form + こそ (思えばこそ)", "い-adjective ければ + こそ", "Noun / な-adjective + であればこそ"],
    explanation: [
      "ば normally means \"if\", but with こそ after it the condition is a fact, and the sentence stresses that this fact and nothing else is the reason. 君を信じればこそ、頼んだのだ means \"I asked you precisely because I trust you\".",
      "It's used for reasons the speaker sees as good ones, often to explain something that could be misunderstood: a scolding that comes from love, or hard work made possible by good health. The sentence often ends with のだ or んだ.",
    ],
    notes: [
      "〜からこそ also means \"precisely because\" and is the everyday choice. ばこそ is literary and sounds more heartfelt.",
      "It isn't used for bad causes. For \"just because I was late, I lost my chance\", use 〜ばかりに.",
    ],
    match: { before: [(t) => t.form === "仮定形"], blank: [particle("ば"), particle("こそ")] },
    choices: ["ども", "ばほど", "ばかりに"],
    prefer: [191562, 9448086],
  },
  {
    slug: "koto-ni-wa",
    title: "〜ことに(は)",
    meaning: "to my surprise, strangely enough, luckily …",
    formation: [
      "Verb た-form + ことに(は) (驚いたことに)",
      "い-adjective + ことに(は) (悲しいことに)",
      "な-adjective + な + ことに(は) (残念なことに)",
    ],
    explanation: [
      "Put a word for a feeling or a judgement before ことに, and you tell the listener how to take the news before you give it. うれしいことに、雨がやんだ means \"To my delight, the rain stopped\".",
      "The words that fit are a fairly small set: 驚いた, 困った, がっかりした, 残念な, 不思議な, 奇妙な, ありがたい, 悲しい and others like them. The feeling is the speaker's unless someone else is named, as in 母が驚いたことに (to my mother's surprise).",
    ],
    notes: [
      "The clause after it reports a fact. It can't be a request, an order or something you intend to do.",
      "さらに悪いことに is a handy set phrase: \"to make matters worse\".",
      "The は is optional. ことに on its own is more common.",
    ],
    match: { before: [any(ta, adjective, na)], blank: [word("こと"), particle("に", "格助詞")], after: [comma] },
    en: /^(to (my|our|her|his|every|make)|strange|surpris|fortunate|unfortunate|luckily|sad|thankful|odd|interesting)/i,
    choices: ["ことで", "ことを", "ことなら"],
    prefer: [10769503, 85090, 11351943, 10324288, 11555179, 11527074, 8513511, 180057],
    skip: [167796, 196087],
  },
  {
    slug: "koto-naku",
    title: "〜ことなく",
    meaning: "without (ever) doing",
    formation: ["Verb dictionary form + ことなく"],
    explanation: [
      "Xことなく means that the main action goes on or is completed without X happening. 彼は休むことなく働いた means \"He worked without resting\". What is left out is usually something you'd expect or fear would happen: stopping, hesitating, being noticed.",
      "The verb before it is always in the dictionary form, because the \"not\" is already in なく. Don't say 休まないことなく.",
    ],
    notes: [
      "It belongs to writing and careful speech. In conversation 〜ないで or 〜ずに does the same job.",
      "It doesn't suit small everyday details such as going out without an umbrella. Use 傘を持たないで for that.",
      "どことなく (somehow, vaguely) is a separate word.",
    ],
    match: { before: [dictionaryForm], blank: [word("こと"), word("なく")] },
    en: /\b(without|not|never|continuous)/i,
    choices: ["ことから", "ことで", "ことばかり"],
    prefer: [11007846, 2090908, 101042, 10659449, 10963654, 111991, 96561, 1641196],
    skip: [8523190, 205218, 1667764],
  },
  {
    slug: "nai-kagiri",
    title: "〜ない限り",
    meaning: "unless; as long as … not",
    formation: ["Verb ない-form + 限り", "Noun / な-adjective + でない + 限り"],
    explanation: [
      "Xない限り sets the one condition that could change things: while X doesn't happen, the second half stays true. 謝らない限り、許さない means \"I won't forgive you unless you apologise\". English \"unless\" already includes the \"not\"; Japanese says it openly with ない.",
      "The second half is usually negative or unwelcome (can't, won't, will fail), but it can also be a plan that stands unless something gets in the way: 雨が降らない限り、試合をします, \"We'll play unless it rains\".",
    ],
    notes: [
      "Compared with 〜なければ (if not), ない限り is stronger: it covers the whole time that the condition isn't met.",
      "〜ないことには is close, but the second half must be negative, and it stresses a step you have to take first.",
    ],
    match: { blank: [nai, kagiri] },
    en: /\b(unless|as long as|so long as|without|barring)\b/i,
    choices: ["ないように", "ないくせに", "ないばかりに"],
    prefer: [2075882, 10900482, 1650127, 8989809, 2733838, 193204, 179912, 2167639],
    skip: [230683, 169253],
  },
  {
    slug: "kagiri-dewa",
    title: "〜限りでは",
    meaning: "as far as (I know, can see, remember)",
    formation: [
      "Verb plain form + 限りでは (知る限りでは, 知っている限りでは)",
      "Verb た-form + 限りでは (調べた限りでは)",
    ],
    explanation: [
      "X限りでは limits a statement to the information you have. It goes with verbs of knowing, seeing, hearing, remembering and checking: 私が聞いた限りでは、会議は中止です means \"As far as I've heard, the meeting is off\". You're saying there may be facts you're not aware of.",
      "The person who has the information can be marked with が or の: 私が知る限りでは and 私の知る限りでは are the same.",
    ],
    notes: [
      "You can also say just 知る限り, without では. Adding では brings in the feeling \"within that limit, at least\".",
      "The second half is a statement about how things are, not a request or a decision.",
      "This is different from 〜限り meaning \"as long as\" (生きている限り, as long as I live), which sets a period of time or a condition.",
    ],
    match: { before: [any(verb, aux("た"))], blank: [kagiri, particle("で"), particle("は")] },
    en: /\b(as far as|so far as|that I know|knowledge|remember|recall)\b/i,
    choices: ["ほどでは", "わりには", "ばかりでは"],
    prefer: [163081, 8983456, 11015728, 1039884, 11992140, 163869, 115509, 163051],
  },
  {
    slug: "kurai-nara",
    title: "〜くらいなら",
    meaning: "rather than (do that); if it comes to that, I'd sooner …",
    formation: ["Verb dictionary form + くらいなら / ぐらいなら"],
    explanation: [
      "XくらいならY picks out X as something so unattractive that even Y is better. Y is often not good in itself; it's simply less bad. あの人に頼むくらいなら、自分でやる means \"I'd rather do it myself than ask that person\".",
      "Watch the order: the thing you reject comes first. The sentence usually ends with ほうがいい, ほうがましだ (would be less bad) or a plain statement of what you'd do instead.",
    ],
    notes: [
      "〜より just compares two things. くらいなら adds strong dislike of the first one, so it can sound harsh about people.",
      "くらいなら after a noun or number is a different use: 千円くらいならある means \"I have about 1,000 yen, at least\".",
    ],
    accept: { くらいなら: ["ぐらいなら"], ぐらいなら: ["くらいなら"] },
    match: { before: [dictionaryForm], blank: [word("くらい", "ぐらい"), aux("だ", "なら")] },
    en: /\b(rather|better|may as well|might as well|sooner|quit)\b/i,
    choices: ["からには", "ついでに", "ばかりに"],
    prefer: [9793303, 9817327, 223944, 11317063, 126451, 171213, 222682, 230157],
    skip: [
      182956, 10017919, 10194787, 10330108, 204081, 229539, 3467038, 12067975, 1129876, 2197776, 9035865, 185463, 10726937, 173270, 11970312,
      740980, 149907, 99814, 204030, 221269, 138525, 149804, 152737, 159638, 179264, 204381, 154863, 94845, 225805, 118621, 118622, 118625,
    ],
  },
  {
    slug: "dake-as-much-as",
    title: "〜だけ (as much as)",
    meaning: "as much as; as many as",
    formation: [
      "できるだけ (as … as possible)",
      "Verb stem + たい + だけ (食べたいだけ)",
      "Potential verb + だけ (買えるだけ)",
      "欲しいだけ / 好きなだけ / 必要なだけ",
    ],
    explanation: [
      "Besides \"only\", だけ can mark an amount that goes right up to a limit. The word before it sets the limit: what you want, what you like, what you can manage or what you need. 好きなだけ飲んでください means \"Drink as much as you like\".",
      "The same verb often appears on both sides: 泣きたいだけ泣いた, \"I cried as much as I wanted to\". できるだけ works the same way and has become a set phrase: できるだけ早く is \"as early as possible\". Before a noun, add の: 持てるだけの荷物, as much luggage as one can carry.",
    ],
    notes: [
      "To tell the two apart, look at what follows. 食べたいだけだ (at the end of a sentence) is \"I just want to eat\"; 食べたいだけ食べる is \"eat as much as I want\".",
      "なるべく is close to できるだけ but a little softer, more like \"if possible\".",
    ],
    match: [
      { before: [any(aux("たい", "たい"), base("欲しい", "ほしい"), na, word("買える", "やれる", "出来る", "できる", "取れる", "持てる"))], blank: [particle("だけ")] },
      { blank: [word("できるだけ", "出来るだけ")] },
    ],
    en: /\bas (much|many|long|soon|quickly|fast|hard|clearly|neat|polite)\b|what you need/i,
    require: (toks) => !/だけ(だ|で|な|、|。)/.test(textOf(toks)),
    choices: (answer) => (textOf(answer) === "だけ" ? ["ばかり", "しか", "まで"] : ["できるばかり", "できるから", "できるまで"]),
    prefer: [9511412, 3607788, 202343, 118494, 233925, 4153538, 11771126, 123564],
  },
  {
    slug: "te-miseru",
    title: "〜てみせる",
    meaning: "do it to show someone; I will do it, just watch",
    formation: ["Verb て-form + みせる"],
    explanation: [
      "見せる means \"to show\", and after a て-form it keeps that idea in two ways. The first is doing something in front of others so that they can see it: 先生は漢字を書いてみせた, \"The teacher wrote the kanji to show us\". It may be a demonstration, a performance or a bit of acting.",
      "The second is a promise with pride in it. When the speaker says 次は勝ってみせる, it means \"I'll win next time, you'll see\". The result is hard to achieve, and the speaker is declaring that they'll prove they can do it. Words such as 必ず, きっと and 絶対に often come before it.",
    ],
    notes: [
      "Don't mix it up with 〜てみる, \"try doing\". 作ってみる is \"I'll have a go at making it\"; 作ってみせる is \"I'll make it, no matter what\".",
      "The determined use is a strong statement about yourself, so it isn't used for modest plans. 〜つもりです is safer there.",
      "The helper verb is normally written in kana, though 見せる also appears.",
    ],
    match: [
      { before: [verb], blank: [te, (t) => showing(t) && t.form === "基本形"] },
      { before: [verb], blank: [te, showing, any(ta, aux("ます", "ます"))] },
    ],
    choices: (answer) => helperVerbs(answer).map((c) => (textOf(answer).startsWith("で") ? c.replace(/^て/, "で") : c)),
    prefer: [199417, 85475, 10610046, 214060, 159219, 1689972, 10629285, 196617],
    skip: [100880, 104207, 142114, 7894419],
  },
  {
    slug: "ka-no-you-ni",
    title: "〜かのように",
    meaning: "as if; as though",
    formation: [
      "Verb / い-adjective plain form + かのように",
      "Noun / な-adjective + (である) + かのように",
      "… + かのような + Noun",
    ],
    explanation: [
      "かのように describes something by comparing it with a situation that isn't real, or that the speaker doesn't believe. 彼は社長であるかのように話す means \"He talks as if he were the president\", and he isn't.",
      "The か is the doubt: \"is it so? it looks that way\". That's the difference from plain ように, which can also point to a real likeness. まるで or あたかも often comes earlier in the sentence to announce the comparison.",
      "It behaves like a な-adjective: かのように before a verb, かのような before a noun, かのようだ at the end.",
    ],
    notes: [
      "It's a little formal. In conversation people usually say 〜みたいに or 〜ように.",
      "For something that would already have happened, use the た-form: 雪が降ったかのように白い, \"as white as if it had snowed\".",
    ],
    match: { blank: [particle("か"), particle("の"), word("よう"), any(particle("に"), na)] },
    en: /\b(as if|as though|like)\b/i,
    choices: (answer) => (textOf(answer).endsWith("な") ? ["までの", "だけの", "ための"] : ["ばかりに", "からこそ", "ために"]),
    prefer: [9884701, 100533, 2618939, 101450, 195140, 9183111, 90938, 86041],
    skip: [109429, 109431, 110730, 99927, 106445, 110733, 1190317],
  },
  {
    slug: "yara-yara",
    title: "〜やら〜やら",
    meaning: "what with … and …; things like … and …",
    formation: [
      "Noun + やら + Noun + やら",
      "Verb dictionary form + やら + Verb dictionary form + やら",
      "い-adjective + やら + い-adjective + やら",
    ],
    explanation: [
      "やら goes after each of two (or more) examples and suggests that there's plenty more besides. The picture is one of muddle: too many things, or too many feelings, at once. 掃除やら洗濯やらで、一日が終わった means \"What with cleaning and washing, the day was over\".",
      "やらで is very common, because the list so often explains a result: tiredness, a spoiled plan, being busy. With feelings, it shows that they're mixed: うれしいやら恥ずかしいやら, \"both happy and embarrassed\".",
    ],
    notes: [
      "〜や〜など also gives examples, but it's neutral. 〜たり〜たり lists actions without the sense of confusion.",
      "何やら (something or other) and どうやら (apparently) are separate words.",
    ],
    match: { blank: [particle("やら")] },
    require: (toks) => toks.filter((t) => t.s === "やら" && t.pos === "助詞").length > 1,
    firstMatch: true,
    choices: ["さえ", "しか", "こそ"],
    prefer: [169081, 183492, 84000, 394541, 85880, 123806, 180019, 180367],
    skip: [9855965, 10990476, 75533, 75556, 75929, 173666, 84001, 83999],
  },
  {
    slug: "toka-de",
    title: "〜とか(で)",
    meaning: "I heard something like; because (or so they say)",
    formation: ["Plain form + とかで + result", "Plain form + とか (at the end of a sentence)", "Noun / な-adjective + (だ) + とか"],
    explanation: [
      "Here とか passes on something you heard without vouching for the details. At the end of a sentence it means \"or so I hear\": 来月結婚するとか means \"I hear she's getting married next month, or something like that\".",
      "とかで adds \"because\": the hearsay is the reason for what follows. 電車が遅れたとかで、彼はまだ来ていない means \"He isn't here yet, because his train was late or something\". You're repeating the reason as you were given it, not confirming it.",
    ],
    notes: [
      "〜そうだ and 〜ということだ report hearsay more reliably. とか says your memory or your source is vague.",
      "This isn't the とか that lists examples (肉とか魚とか, meat, fish and so on).",
      "It can sound careless if the details matter, so avoid it when passing on a message at work.",
    ],
    match: [
      { before: [any(dictionaryForm, adjective, ta)], blank: [particle("とか"), word("で")] },
      { before: [any(aux("だ", "だ"), nai)], blank: [particle("と"), particle("か")], after: [END] },
    ],
    choices: (answer) => (textOf(answer).endsWith("で") ? ["くせに", "わりに", "ほどで"] : ["ため", "ほど", "まま"]),
    prefer: [1099230, 83627, 997173],
    skip: [75049, 217055],
  },
  {
    slug: "to-iu-to",
    title: "〜というと / 〜といえば",
    meaning: "speaking of; when you say …, what comes to mind is …",
    formation: ["Noun + といえば", "Noun + というと"],
    explanation: [
      "Both pick up a word and use it as the starting point for what comes next. One use is changing direction in a conversation: 旅行といえば、去年の写真を見ましたか, \"Speaking of travel, did you see last year's photos?\".",
      "The other use names what the word brings to mind first: 冬といえば鍋だ, \"When you think of winter, it's hotpot\". Questions such as 日本といえば何を思い浮かべますか follow the same idea.",
      "というと has one job that といえば doesn't: checking what someone has just said. 山田さんというと、あの背の高い人ですか means \"By Yamada, do you mean that tall man?\".",
    ],
    notes: [
      "〜といったら names a typical example in the same way, but with stronger feeling.",
      "どちらかといえば (if anything) and 正直に言うと (to be honest) are set phrases, not this pattern.",
    ],
    accept: { と言えば: ["というと"], といえば: ["というと"], 3167129: ["というと", "といったら"], 194657: ["というと", "といったら"] },
    match: { before: [pos("名詞")], blank: [particle("と"), word("いえ", "言え"), particle("ば")] },
    en: /\b(speaking|talking|mention|when you think|comes to mind|associate)\b/i,
    choices: ["というより", "にしては", "どころか"],
    prefer: [215149, 1158677, 188295, 3167129, 194861, 194657, 182009, 148472],
    skip: [202029],
  },
  {
    slug: "to-ittara",
    title: "〜といったら",
    meaning: "when it comes to …; how …!",
    formation: ["Noun + といったら", "い-adjective / Verb plain form + こと + といったら"],
    explanation: [
      "といったら holds a topic up for special attention because the speaker is struck by it: surprised, impressed or fed up. あの店のパンといったら、本当においしい means \"The bread at that place, let me tell you, is really good\".",
      "Speakers often don't finish. その寒さといったら… leaves the listener to imagine just how cold it was, much like \"The cold, I can't tell you!\" in English. Set endings such as 言葉にできない (beyond words) may fill the gap.",
    ],
    notes: [
      "といえば is calmer: it introduces a related topic. といったら carries emotion, or insists that this one thing is the best example.",
      "In casual speech, 〜ったらありゃしない after an い-adjective means \"unbelievably …\": 面倒くさいったらありゃしない, \"It's such a pain\". It's mostly for complaints.",
      "Xと言ったら can also be the ordinary \"if / when I said X\", with no emphasis at all.",
    ],
    accept: { 116190: ["ときたら"], 116880: ["ときたら"], 164371: ["といえば"], 226161: ["といえば"] },
    match: { before: [pos("名詞")], blank: [particle("と"), word("いっ", "言っ"), aux("た", "たら")] },
    require: (toks) => !/[何んそ]と(言|い)ったら|」と/.test(textOf(toks)),
    choices: ["というより", "とともに", "どころか"],
    prefer: [115816, 116190, 226161, 217659, 116880, 164371],
    skip: [76234, 460420, 158150],
  },
  {
    slug: "toshite-wa",
    title: "〜としては",
    meaning: "for, as (from that position, or by that standard)",
    formation: ["Noun + としては"],
    explanation: [
      "With a person or group, としては gives the view from that position. 私としては、反対です means \"For my part, I'm against it\". It suggests that others may see things differently, which makes an opinion sound more considered.",
      "With a type of thing, it sets the standard you're judging by: 日本の家としては広い means \"It's large for a Japanese house\". The house really is a Japanese one, but it doesn't match the usual picture of the type.",
    ],
    notes: [
      "〜にしては is also \"for a …\", but it stresses that the result goes against what you'd expect. 子供にしては is often a surprised remark; 〜としては is a calmer judgement within a category.",
      "〜にとっては is about how something affects a person (私にとっては難しい, it's hard for me). 〜としては is about the position someone speaks or acts from.",
      "Don't confuse it with 〜ようとしては, a form of 〜ようとする (try to).",
    ],
    match: { before: [pos("名詞")], blank: [particle("として"), particle("は")] },
    en: /\b(for (my|a|an|one|his)|as for|my opinion|as .* go(es)?|as an?)\b/i,
    choices: ["によっては", "にわたっては", "をめぐっては"],
    prefer: [11559365, 513824, 1087652, 218686, 164932, 145900, 107088, 231847],
    skip: [88463, 94413, 162901],
  },
  {
    slug: "ta-tokoro",
    title: "〜たところ",
    meaning: "when I did …, I found; I did …, and it turned out",
    formation: ["Verb た-form + ところ、+ what happened or what was found"],
    explanation: [
      "XたところY says that you did X and Y is what came of it: an answer, a discovery or an outcome you couldn't control. 店に電話したところ、今日は休みだった means \"I rang the shop and found it was closed today\".",
      "It's typical after asking, checking and trying: 聞いたところ, 調べたところ, やってみたところ. Y may be good or bad, expected or not; たところ only introduces it. The second half is a fact in the past or a state that you found.",
    ],
    notes: [
      "It's a little formal and is common in reports and letters. 〜たら covers the same ground in conversation.",
      "Y can't be your own deliberate next step. For \"I went home and then cooked\", use 〜てから.",
      "After 〜ていた it means \"I was just doing … when\": 帰ろうとしていたところ、電話が鳴った.",
      "One extra syllable changes everything: 〜たところで is \"even if\" with a hopeless result, and 〜たところだ is \"have just done\".",
    ],
    match: [
      { before: [verb], blank: [any(ta, aux("だ", "だ")), tokoro], after: [comma] },
      { before: [base("調べる")], blank: [ta, tokoro], after: [word("間違い")] },
    ],
    require: (toks) => !/(見|一見し)たところ/.test(textOf(toks)),
    choices: (answer) => ["まま", "ほど", "きり"].map((c) => answer[0].s + c),
    prefer: [154227, 141484, 119110, 143211, 8210831, 120662, 221077, 3367130],
    skip: [202902, 175188, 215770, 190660, 997185, 10837243],
  },
  {
    slug: "tokoro-wo",
    title: "〜ところを",
    meaning: "just as, in the act of (being caught, seen or helped)",
    formation: [
      "Verb ている + ところを",
      "Verb dictionary form + ところを (盗むところを)",
      "Verb volitional + とする + ところを (逃げようとするところを)",
      "い-adjective + ところを (危ないところを)",
    ],
    explanation: [
      "ところ here is a moment or a scene, and を makes that scene the object of the next verb. Something is done to a person at exactly that point: 寝ているところを起こされた means \"I was woken up while I was asleep\".",
      "The verbs that follow act on the person from outside: 見られる (be seen), 見つかる (be found), 捕まえる (catch), 助ける (rescue), 起こす (wake). Often the moment is an awkward one for whoever is caught.",
    ],
    notes: [
      "〜ところに and 〜ところへ mean that something arrives or happens at that moment, so they go with verbs like 来る: 出かけるところに、客が来た. Use ところを when the next verb needs an object.",
      "ところを can also be simply \"the place\" as an object (住んでいるところを聞く). Check whether a place or a moment is meant.",
      "お忙しいところをすみません (sorry to trouble you when you're busy) is a polite set phrase from the same idea.",
    ],
    match: { before: [any(dictionaryForm, adjective)], blank: [tokoro, particle("を")] },
    en: /\b(caught|catch|seen|saw|see|saved|found|spotted)\b/i,
    require: (toks) => /(捕|つかま|見つか|見られ|押さえ|助け|発見さ)/.test(textOf(toks)),
    choices: ["ところに", "ところへ", "わけを"],
    prefer: [121036, 9453378, 10144918, 108677, 1644793, 210142, 9700722, 102502],
    skip: [230024, 230047, 9770244, 11582481, 2312671, 111296],
  },
];
