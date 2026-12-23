import { all, any, aux, base, noun, not, particle, pos, verb, word, type Pred, type Tok } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, textOf, type GrammarSource } from "../source";

const nai = aux("ない", "ない");
const ni = particle("に");
const koto = all(pos("名詞", "非自立"), word("こと", "事"));
const you = all(pos("名詞", "非自立"), word("よう"));
const tame = word("ため", "為");
/** The く form of an い-adjective (寒く), but not なく from ない. */
const kuForm: Pred = (t) => t.pos === "形容詞" && t.d1 === "自立" && t.form === "連用テ接続" && t.base !== "ない" && t.base !== "無い";
/** A second verb attached to a stem (飲み過ぎる), in any form. */
const helper = (...forms: string[]): Pred => all(verb, base(...forms), (t) => t.d1 === "非自立");

/** 寒く → 寒い, 寒くて, 寒かった: real forms of the word, none of which can stand before なる or する. */
function kuChoices(answer: Tok[]): string[] {
  const dict = answer[0].base;
  const root = dict.slice(0, -1);
  return [dict === "よい" || dict === "良い" ? "いい" : dict, `${root}くて`, `${root}かった`];
}

/** Other helper verbs in the answer's form. All of these conjugate like 食べる, so only る comes and goes. */
const helperChoices = (...roots: string[]) => (answer: Tok[]) => roots.map((r) => r + (answer[0].form === "基本形" ? "る" : ""));

export const points: GrammarSource[] = [
  {
    slug: "tokoro",
    title: "〜ところ",
    meaning: "about to …; in the middle of …; have just …",
    formation: ["Verb (dictionary form) + ところ: about to", "Verb て-form + いる + ところ: in the middle of", "Verb (た-form) + ところ: have just", "Then だ / です / だった"],
    explanation: [
      "ところ is the noun \"place\", here used for a point in time: where you are in an action. The verb before it says which point. 食べるところです, I'm about to eat; 食べているところです, I'm in the middle of eating; 食べたところです, I've just eaten.",
      "It gives an up-to-the-minute report, so it often comes with 今 (now), ちょうど (just, exactly) or たった今 (this very moment). With だった the point lies in the past: 出かけるところだった, I was just about to go out.",
    ],
    notes: [
      "〜たばかり also means \"have just\", but it can cover weeks or months if that feels recent to the speaker. 〜たところ is only for the moments right after the action.",
      "〜るところだった can also mean something nearly happened: 忘れるところだった, I almost forgot.",
    ],
    match: { before: [any(dictionaryForm, ta)], blank: [all(pos("名詞", "非自立"), word("ところ", "所"))], after: [any(aux("だ"), aux("です"))] },
    en: /\b(just|about to|now|almost|nearly)\b/i,
    prefer: [202898, 3449200, 157026, 8956800, 84695, 10774565, 194134, 93077],
    choices: ["はず", "から", "まで"],
  },
  {
    slug: "ku-naru",
    title: "〜くなる",
    meaning: "become …, get … (い-adjectives)",
    formation: ["い-adjective without い + く + なる (寒い → 寒くなる)", "いい → よくなる"],
    explanation: [
      "To say that something becomes hot, dark or big, change the adjective's final い to く and add なる (become): 外が暗くなりました, it got dark outside.",
      "なる describes the change itself, not who caused it. For a change that has begun and is still going on, use なってくる: 暖かくなってきました, it's getting warmer.",
    ],
    notes: ["Nouns and な-adjectives take に instead of く: 静かになる, become quiet; 先生になる, become a teacher."],
    match: { blank: [kuForm], after: [base("なる")] },
    en: /\b(get|gets|getting|got|gotten|become|becomes|becoming|became|grow|grows|growing|grew)\b/i,
    prefer: [191277, 184011, 2130906, 137756, 80465, 126741, 212158, 8969839],
    choices: kuChoices,
  },
  {
    slug: "ku-suru",
    title: "〜くする / 〜にする",
    meaning: "make something …",
    formation: ["い-adjective without い + く + する (短い → 短くする)", "な-adjective + に + する (きれい → きれいにする)", "Noun + に + する"],
    explanation: [
      "Where なる says that something becomes a certain way, する says that someone makes it that way. The thing changed takes を: 部屋を明るくする, make the room bright; 部屋をきれいにする, make the room clean.",
      "The endings are the same as with なる: く for い-adjectives, に for な-adjectives and nouns. Compare 音が大きくなった (the sound got louder) with 音を大きくした (I made the sound louder).",
    ],
    notes: ["静かにする means \"be quiet\", that is, keep yourself quiet. Some pairs are set phrases: 大切にする, treat with care."],
    match: [
      { blank: [kuForm], after: [base("する")] },
      { before: [pos("名詞", "形容動詞語幹")], blank: [ni], after: [base("する")] },
      { before: [particle("を"), all(noun, not(pos("名詞", "形容動詞語幹")))], blank: [ni], after: [base("する")] },
    ],
    en: /\b(make|makes|made|turn|clean|quiet|quieter|louder|lower|cheaper)\b/i,
    prefer: [219913, 84129, 1186752, 10161397, 192294, 89288, 192614, 182274],
    skip: [166326, 190688],
    choices: (answer) => (textOf(answer) === "に" ? ["が", "で", "を"] : kuChoices(answer)),
  },
  {
    slug: "you-ni-naru",
    title: "〜ようになる",
    meaning: "come to …; reach the point where …; become able to …",
    formation: ["Verb (dictionary form) + ように + なる", "Often with a potential verb: 話せる + ようになる"],
    explanation: [
      "Adjectives and nouns only need く or に before なる, but verbs need ように. It describes a gradual change to a new ability, habit or situation: 漢字が読めるようになりました, I've become able to read kanji; 野菜を食べるようになった, he has come to eat vegetables (he didn't before).",
      "With a potential verb it is the natural way to say you learned how to do something. 泳げます only says you can swim; 泳げるようになりました says you couldn't before and now you can.",
    ],
    notes: ["For a change to not doing something, use 〜なくなる: 食べなくなった, he stopped eating it."],
    match: { before: [dictionaryForm], blank: [you, ni], after: [base("なる")] },
    en: /\b(able|can|learn|learned|learning|get to|got to|come to|came to|have started)\b/i,
    prefer: [10711650, 214803, 8967763, 208586, 11025017, 930305, 792549, 10784166],
    // Wrong readings of 弾ける and 数日.
    skip: [2434285, 2263736],
    choices: ["ために", "のに", "前に"],
  },
  {
    slug: "you-ni-suru",
    title: "〜ようにする",
    meaning: "try to …, make sure to …",
    formation: ["Verb (dictionary form) + ように + する", "Verb (ない-form) + ように + する"],
    explanation: [
      "This says you make an effort so that something happens, or doesn't: 早く寝るようにします, I'll make sure to go to bed early; 遅れないようにします, I'll try not to be late.",
      "With している it describes an effort you keep up as a habit: 毎日歩くようにしています, I try to walk every day. With てください it asks for care, a little softer than a direct order.",
    ],
    notes: [
      "〜ことにする is the moment of deciding; 〜ようにする is the effort that follows, and it may not always succeed.",
      "〜てみる also translates as \"try\", but it means trying something once to see what it's like.",
    ],
    match: { before: [any(dictionaryForm, nai)], blank: [you, ni], after: [base("する")] },
    en: /\b(try|tries|tried|trying|make sure|avoid|see to it|rule|careful)\b/i,
    prefer: [11029564, 10465367, 2045892, 8869424, 9270731, 172196, 11726902, 184725],
    choices: ["ために", "のに", "までに"],
  },
  {
    slug: "ni-suru",
    title: "〜にする (choose)",
    meaning: "decide on …, go for …, have …",
    formation: ["Noun + に + する", "Question word + に + する (何にする?)"],
    explanation: [
      "に plus する picks one option out of several. It's what you say when ordering or choosing: 私はコーヒーにします, I'll have coffee. Asking uses the same pattern: 何にしますか, what will you have?",
      "The volitional form suggests a choice for everyone: 昼ご飯はカレーにしよう, let's have curry for lunch. It works for times and dates as well as things.",
    ],
    notes: ["Keep に. With を the meaning changes: 何をしますか asks what you'll do, not what you'll choose."],
    match: { before: [any(noun, all(pos("名詞", "非自立"), word("の")))], blank: [ni], after: [base("する")] },
    en: /\b(I'll (have|take)|which|let's (have|eat)|will you have|do you want)\b/i,
    prefer: [11053904, 9706471, 10766999, 137394, 9149298, 198453, 11909823, 194676],
    choices: ["が", "で", "へ"],
  },
  {
    slug: "koto-ni-suru",
    title: "〜ことにする",
    meaning: "decide to …",
    formation: ["Verb (dictionary form) + ことに + する", "Verb (ない-form) + ことに + する"],
    explanation: [
      "こと turns the verb into a thing you can choose, and にする chooses it: 日本へ行くことにしました, I've decided to go to Japan. The person the sentence is about makes the decision.",
      "In the past form the decision has been made. ことにする can announce one on the spot: もう帰ることにする, I think I'll go home now. ことにしている describes a personal rule you decided on and stick to: 毎朝走ることにしている, I make a point of running every morning.",
    ],
    notes: ["If the decision came from others or from circumstances, use 〜ことになる."],
    match: { before: [any(dictionaryForm, nai)], blank: [koto, ni], after: [base("する")] },
    en: /\b(decided?|make it a rule|makes it a rule)\b/i,
    prefer: [4716226, 10298606, 8545617, 8935217, 12142629, 12593035, 152738, 9821546],
    choices: ["ことを", "ことが", "ために"],
  },
  {
    slug: "koto-ni-naru",
    title: "〜ことになる",
    meaning: "it's been decided that …; will have to …; end up …ing",
    formation: ["Verb (dictionary form) + ことに + なる", "Verb (ない-form) + ことに + なる"],
    explanation: [
      "This presents something as decided or as the way things turned out, without saying \"I chose this\": 来月、大阪で働くことになりました, it's been decided that I'll work in Osaka next month.",
      "It also points to where things are heading, whether you planned it or not: このままでは、一人で全部やることになる, at this rate I'll end up doing it all alone. In English this is often \"will have to\", \"will end up\" or just \"will\".",
    ],
    notes: ["People often use ことになりました to announce their own news, such as a new job or a wedding. It sounds more modest than ことにしました.", "ことになっている (casually ことになってる) describes an arrangement or rule already in place, like \"be supposed to\": 三時に会うことになっている, we're supposed to meet at three."],
    match: { before: [any(dictionaryForm, nai)], blank: [koto, ni], after: [base("なる")] },
    en: /\b(decided|end up|ended up|supposed to|have to|had to|going to|will be)\b/i,
    prefer: [9780631, 226905, 10808957, 78692, 212988, 125982, 13894329, 2107017],
    readings: { 125982: { 間: "あいだ" } },
    choices: ["ことを", "ことが", "ために"],
  },
  {
    slug: "tame-ni-purpose",
    title: "〜ために (in order to)",
    meaning: "in order to …; for the sake of …",
    formation: ["Verb (dictionary form) + ために", "Noun + の + ために"],
    explanation: [
      "ために gives the goal of an action: 車を買うために働いています, I'm working in order to buy a car. The verb before it is something you do on purpose, and both halves of the sentence have the same subject.",
      "With a noun it means \"for\" or \"for the sake of\": 家族のために働く, work for one's family. The question 何のために asks \"what for?\"",
    ],
    notes: [
      "For a goal you can't directly control, such as one with a potential verb, use 〜ように instead. A ない-form usually takes 〜ように too: 読めるように, so that it can be read; 忘れないように, so as not to forget.",
      "After a た-form, an adjective or some nouns, ため gives a cause instead: 雨のために, because of the rain.",
    ],
    match: [
      { before: [all(verb, dictionaryForm)], blank: [tame, ni] },
      { before: [particle("の")], blank: [tame, ni], after: [not(base("なる"))] },
    ],
    en: /^(?!.*\b(because|prevented|due to)\b).*\b(to|for|so that)\b/i,
    prefer: [13550201, 166240, 628614, 156163, 187717, 9524703, 9955672, 77322],
    choices: ["代わりに", "までに", "あいだに"],
  },
  {
    slug: "you-ni-so-that",
    title: "〜ように (so that)",
    meaning: "so that …; so as not to …",
    formation: ["Potential or non-controllable verb (dictionary form) + ように", "Verb (ない-form) + ように"],
    explanation: [
      "ように names a state you hope to bring about, then the main clause says what you do for it: みんなに見えるように、大きく書きます, I'll write it big so that everyone can see it.",
      "Before it come verbs you can't simply decide to do: potential verbs (読める), verbs such as 見える and わかる, and ない-forms. 忘れないようにメモします, I'll make a note so that I don't forget.",
    ],
    notes: [
      "〜ために is for a goal you carry out yourself: 勝つために練習する, practise in order to win. Unlike ために, ように also allows the two halves to have different subjects.",
      "The same words after a verb of telling or asking report a request: 来るように言う, tell someone to come.",
    ],
    match: { before: [any(dictionaryForm, nai)], blank: [you, ni], after: [not(any(base("する", "なる", "言う", "いう", "見える", "思う", "思える", "頼む"), word("は", "と", "に")))] },
    en: /\b(so (that |I |you |we |he |she )|not to|enough (for|to))\b/i,
    prefer: [194964, 9824134, 9088889, 11777933, 124706, 12725719, 110690, 124965],
    choices: ["のに", "までに", "あいだに"],
  },
  {
    slug: "noni-purpose",
    title: "〜のに (for doing)",
    meaning: "for …ing; to … (what it takes, or what something is good for)",
    formation: ["Verb (dictionary form) + のに + かかる / 使う / 必要だ / 便利だ / いい …"],
    explanation: [
      "Here の turns the verb into a noun and に means \"for\". The rest of the sentence says how much time or money the action takes, what is used for it, or what is good for it: 駅まで歩くのに二十分かかります, it takes twenty minutes to walk to the station.",
      "The words after it come from a small group: かかる (take), 使う (use), 必要 (necessary), 便利 (convenient), 役に立つ (be useful), いい (good). このかばんは旅行するのに便利です, this bag is handy for travelling.",
    ],
    notes: [
      "Don't mix this up with 〜のに meaning \"even though\". That one joins two clauses that clash; this one follows a dictionary-form verb and leads into a cost, a use or a judgement.",
      "〜ために states the aim of a whole action. For the time something takes, のに is the usual choice.",
    ],
    match: [
      { before: [all(verb, dictionaryForm)], blank: [all(pos("名詞", "非自立"), word("の")), all(ni, (t) => t.d1 === "格助詞")] },
      { before: [all(verb, dictionaryForm)], blank: [word("のに")] },
    ],
    require: (toks) => /のに.*(かか|必要|便利|使|役|十分)/.test(textOf(toks)),
    en: /\b(take|took|takes|cost|costs|use|used|useful|enough|helps)\b/i,
    prefer: [234128, 213666, 10777125, 9883988, 203933, 218278, 126859, 167654],
    readings: { 222091: { 小屋: "ごや" } },
    // Not ので: "I write reports, so I use a computer" would fit too.
    choices: ["のを", "のと", "のか"],
  },
  {
    slug: "sugiru",
    title: "〜すぎる",
    meaning: "too …; … too much",
    formation: ["Verb stem + すぎる (食べ + すぎる)", "い-adjective without い + すぎる (高 + すぎる)", "な-adjective + すぎる (静か + すぎる)", "いい → よすぎる"],
    explanation: [
      "すぎる on its own means \"pass, go beyond\". Attached to another word it says that something goes past the right amount: 昨日飲みすぎた, I drank too much yesterday; この靴は大きすぎる, these shoes are too big.",
      "The whole thing conjugates like 食べる: すぎます, すぎた, すぎて. It may be written すぎる or 過ぎる.",
    ],
    notes: ["とても高い is just \"very expensive\". 高すぎる says the price is a problem.", "The stem すぎ also works as a noun: 食べすぎはよくない, overeating isn't good."],
    match: [
      { before: [stem], blank: [helper("すぎる", "過ぎる")] },
      { before: [any(pos("形容詞", "自立"), pos("名詞", "形容動詞語幹"))], blank: [all(helper("すぎる", "過ぎる"), dictionaryForm)] },
    ],
    en: /\b(too|over\w+)\b/i,
    prefer: [12662602, 219375, 223620, 9101449, 223829, 3515316, 8762240, 224217],
    choices: (answer, sentence) => {
      const before = sentence[sentence.indexOf(answer[0]) - 1];
      if (before?.pos === "形容詞") return ["くなる", "そうだ", "くする"];
      if (before?.pos === "名詞") return ["になる", "そうだ", "にする"];
      return helperChoices("始め", "続け", "終え")(answer);
    },
  },
  {
    slug: "yasui",
    title: "〜やすい",
    meaning: "easy to …; tends to …",
    formation: ["Verb stem + やすい (読み + やすい)"],
    explanation: [
      "Add やすい to a verb stem to say the action is easy: この字は読みやすい, this handwriting is easy to read. The result is an い-adjective, so it conjugates like one: 読みやすくない, 読みやすかった, 読みやすい本.",
      "With verbs for things that just happen, it means they happen easily or often: 風邪をひきやすい, catch colds easily; 割れやすい, break easily.",
    ],
    notes: ["This is a different word from 安い (cheap), and it is normally written in kana."],
    match: [
      { before: [stem], blank: [all(helperAdjective("やすい"), (t) => t.form === "基本形")] },
      { before: [stem], blank: [helperAdjective("やすい"), ta] },
    ],
    en: /\b(easy|easily|easier|plain|tend|breakable|slippery|quickly)\b/i,
    prefer: [221402, 8728747, 226187, 11005103, 10543342, 12393539, 79985, 151204],
    choices: (answer) => (answer.length > 1 ? ["にくかった", "たかった", "すぎた"] : ["にくい", "たい", "すぎる"]),
  },
  {
    slug: "nikui",
    title: "〜にくい",
    meaning: "hard to …; doesn't … easily",
    formation: ["Verb stem + にくい (読み + にくい)"],
    explanation: [
      "にくい is the opposite of やすい: it says an action is hard to do. この靴は歩きにくい, these shoes are hard to walk in. It conjugates as an い-adjective too: 歩きにくかった, was hard to walk in.",
      "With verbs for things that just happen, it means they don't happen easily, which can be a good thing: 割れにくいコップ, a cup that doesn't break easily.",
    ],
    notes: ["Hard to do doesn't mean impossible. If something can't be done at all, use the negative potential: 読めない, can't be read."],
    accept: { にくい: ["づらい"], にくかった: ["づらかった"], 197036: [] },
    match: [
      { before: [stem], blank: [all(helperAdjective("にくい"), (t) => t.form === "基本形")] },
      { before: [stem], blank: [helperAdjective("にくい"), ta] },
    ],
    en: /\b(hard|difficult|difficulty|not .* easily)\b/i,
    prefer: [11848314, 11045291, 84054, 221479, 220515, 197036, 220639, 9806370],
    choices: (answer) => (answer.length > 1 ? ["やすかった", "たかった", "すぎた"] : ["やすい", "たい", "すぎる"]),
  },
  {
    slug: "hajimeru",
    title: "〜始める",
    meaning: "start …ing",
    formation: ["Verb stem + 始める (読み + 始める)"],
    explanation: [
      "Attach 始める (begin) to a verb stem to say that an action starts: 日本語を習い始めました, I started learning Japanese. It works for things people do and for things that happen by themselves: 雨が降り始めた, it started raining.",
      "The action has to be one that goes on for a while or happens again and again.",
    ],
    notes: ["On its own, \"begin\" comes in a pair: 始める (someone begins something) and 始まる (something begins). As an ending after a stem, it is always 始める."],
    match: { before: [stem], blank: [helper("始める", "はじめる")] },
    en: /\b(start|started|starting|starts|begin|began|begun|begins|beginning)\b/i,
    prefer: [12703145, 1160682, 208149, 11574648, 160640, 194060, 9943142, 2690753],
    choices: helperChoices("続け", "終え", "すぎ"),
  },
  {
    slug: "owaru",
    title: "〜終わる",
    meaning: "finish …ing",
    formation: ["Verb stem + 終わる (読み + 終わる)"],
    explanation: [
      "Attach 終わる (end) to a verb stem to say that an action is finished all the way to the end: 本を読み終わりました, I've finished reading the book. Compare 読みました, which only says that you read it.",
      "It needs an action with a natural end point, such as eating a meal, writing a letter or reading a book. You can still have an object with を: ご飯を食べ終わる.",
    ],
    notes: [
      "〜終える means the same and is a little more formal: 読み終えた.",
      "For rain and other natural events that simply stop, Japanese says やむ, not 降り終わる: 雨がやんだ, the rain stopped.",
    ],
    accept: { 終わっ: ["終[お]え"], 終わり: ["終[お]え"], 終わる: ["終[お]える"] },
    match: { before: [stem], blank: [helper("終わる", "おわる")] },
    en: /\b(finish|finished|finishing|done|through|after)\b/i,
    prefer: [3868757, 13021519, 9464059, 145116, 9206225, 194491, 12508677, 2921197],
    choices: helperChoices("始め", "続け", "すぎ"),
  },
  {
    slug: "tsuzukeru",
    title: "〜続ける",
    meaning: "keep …ing, go on …ing",
    formation: ["Verb stem + 続ける (歩き + 続ける)"],
    explanation: [
      "Attach 続ける (continue) to a verb stem to say that an action goes on without stopping, or is kept up over a long time: 三時間歩き続けた, I kept walking for three hours; 十年間日本語を勉強し続けている, I've kept on studying Japanese for ten years.",
      "〜ている only says that the action is in progress. 〜続ける stresses that it doesn't stop.",
    ],
    notes: ["On its own, 続ける (someone continues something) pairs with 続く (something continues). After a stem, use 続ける even for most things that happen by themselves. The main exception is 降り続く, used for rain and snow."],
    match: { before: [stem], blank: [helper("続ける", "つづける")] },
    en: /\b(keep|keeps|kept|keeping|continue|continued|continuing|went on|go on|on and on)\b/i,
    prefer: [203607, 3583158, 124704, 225166, 8582304, 123362, 86193, 1869566],
    // Wrong reading of 一晩中.
    skip: [211010],
    choices: helperChoices("始め", "終え", "すぎ"),
  },
  {
    slug: "sa-noun",
    title: "〜さ",
    meaning: "turns an adjective into a noun: size, length, warmth",
    formation: ["い-adjective without い + さ (長い → 長さ)", "な-adjective + さ (便利 → 便利さ)", "いい → よさ"],
    explanation: [
      "さ makes a noun out of an adjective: 高い (high) becomes 高さ (height), 寒い (cold) becomes 寒さ (the cold), 便利 (convenient) becomes 便利さ (convenience). The new word takes particles like any other noun: この箱の大きさは…, the size of this box ….",
      "For things you can measure, it's the neutral word: 長さ is \"length\", even of something short. So how long is it? can be 長さはどのくらいですか.",
    ],
    notes: ["A few adjectives also have a noun in み, for something felt rather than measured: 重さ is weight in kilos, 重み is weightiness. さ works with nearly every adjective; み doesn't."],
    match: { before: [any(pos("形容詞"), pos("名詞", "形容動詞語幹"))], blank: [all(pos("名詞", "接尾"), word("さ"))] },
    en: /\b(high|height|long|length|heavy|weight|big|size|deep|depth|wide|heat|hot|cold|beauty|ease|price|fast|speed)\b/i,
    prefer: [11077885, 11719817, 210451, 187223, 204796, 9737793, 157818, 215994],
    choices: (answer, sentence) => (sentence[sentence.indexOf(answer[0]) - 1]?.pos === "形容詞" ? ["い", "く", "くて"] : ["な", "に", "で"]),
  },
];

/** やすい or にくい after a verb stem, in any form. */
function helperAdjective(dict: string): Pred {
  return (t) => t.pos === "形容詞" && t.d1 === "非自立" && t.base === dict;
}
