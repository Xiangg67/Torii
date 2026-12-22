import { all, any, aux, base, not, particle, pos, word } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, te, textOf, type GrammarSource } from "../source";

/** 言う in its dictionary form. */
const iu = all(dictionaryForm, base("言う", "いう"));

export const points: GrammarSource[] = [
  {
    slug: "tokoro-wo-miru-to",
    title: "〜ところを見ると",
    meaning: "judging from the fact that …; seeing that …",
    formation: ["Verb / い-adjective plain form + ところを見ると", "な-adjective + な + ところを見ると", "Noun + の / である + ところを見ると"],
    explanation: [
      "Use this to draw a conclusion from something you can observe. The clue comes first, the guess second: 電気が消えているところを見ると、もう寝たらしい, seeing that the lights are off, they seem to have gone to bed.",
      "Because the second half is your inference, it normally ends in something like らしい, ようだ, のだろう, かもしれない or に違いない. It doesn't lead into a request or a plan.",
    ],
    notes: [
      "ので or から would state the clue as the cause. ところを見ると only says it is your evidence: the lights being off didn't make them go to bed.",
      "Don't confuse it with a literal ところ (place): 離れたところから見ると means \"seen from a distance\". 見る is often written in kana: ところをみると.",
    ],
    match: { blank: [word("ところ"), particle("を"), base("見る", "みる"), particle("と", "接続助詞")] },
    prefer: [120958, 95646, 196966],
    choices: ["にもかかわらず", "かわりに", "までもなく"],
  },
  {
    slug: "made-even",
    title: "〜まで (even)",
    meaning: "even …; go as far as …",
    formation: ["Noun (+ particle) + まで", "Quoted words + とまで + 言う", "Verb て-form + まで"],
    explanation: [
      "You know まで as \"until\" or \"as far as\". Here the limit is what you would expect, and things have gone all the way past it: 子供にまで笑われた, even children laughed at me. The speaker is surprised, impressed or appalled that it reached this point.",
      "〜とまで言う means \"go so far as to say\": 天才だとまで言われた, they went so far as to call me a genius. After a て-form, まで says how extreme the means are: 借金してまで買いたくない, I don't want to buy it if it means going into debt.",
    ],
    notes: ["も and さえ can also be \"even\". まで adds the picture of something spreading step by step until it reaches an unlikely case, so it suits additions to a list better than a bare minimum."],
    match: { before: [any(particle("と"), particle("に"), te, pos("名詞"))], blank: [particle("まで", "副助詞")], after: [not(word("も"))] },
    en: /so far as to (say|call)|length of saying/i,
    prefer: [11013991, 11029502, 3401032, 105617, 149899, 123606, 75380, 123838],
    choices: ["だけ", "しか", "ほど"],
  },
  {
    slug: "made-mo-nai",
    title: "〜までもない",
    meaning: "there's no need to …; it goes without …ing",
    formation: ["Verb dictionary form + までもない", "Verb dictionary form + までもなく, clause"],
    explanation: [
      "〜までもない says that things don't need to go as far as that action, because the matter is simple or obvious: 辞書を引くまでもない, there's no need to look it up in a dictionary (I already know). The adverbial form is までもなく: 聞くまでもなく分かった, I knew without having to ask.",
      "By far the most common verb is 言う. 言うまでもなく opens a sentence as \"needless to say\", 〜は言うまでもない closes one as \"it goes without saying that …\", and Aは言うまでもなくB means \"B, not to mention A\".",
    ],
    notes: ["〜ことはない also says \"no need to\", but it reassures or advises the listener (心配することはない, no need to worry). 〜までもない is a judgement that the action would be excessive."],
    match: [
      // 言うまでもない is one adjective to the tokeniser, so 言う is always part of the blank, even where it is split.
      { blank: [all(base("言うまでもない"), word("言うまでもない", "言うまでもなく"))] },
      { blank: [iu, word("まで"), word("も"), word("ない", "なく")] },
      { blank: [iu, word("まで"), word("も"), base("ある"), aux("ます", "ませ"), aux("ん")] },
      { before: [all(dictionaryForm, not(iu))], blank: [word("まで"), word("も"), word("ない", "なく")] },
      { before: [all(dictionaryForm, not(iu))], blank: [word("まで"), word("も"), word("なかっ"), aux("た")] },
    ],
    en: /needless to say|goes without saying|not to mention|obviously/i,
    prefer: [174764, 211757, 175539, 76975, 10325649, 189740, 82923, 77230],
    // English says "not worth", a different judgement.
    skip: [11378623],
    choices: (answer) => {
      const [verb, ending] = textOf(answer).split("までも");
      return [`${verb}はずも${ending}`, `${verb}しか${ending}`, `${verb}わけも${ending}`];
    },
  },
  {
    slug: "mono-nara",
    title: "〜ものなら",
    meaning: "if one could (but it's unlikely); if you can …",
    formation: ["Potential verb (dictionary form) + ものなら", "Spoken: もんなら"],
    explanation: [
      "After a potential verb such as できる or 行ける, ものなら sets up an \"if\" that the speaker thinks is impossible or very hard. With 〜たい after it, you get a wish: 戻れるものなら、子供の頃に戻りたい, if only I could go back, I'd go back to my childhood.",
      "With 〜てみろ or 〜てごらん after it, it becomes a dare. The same verb is usually repeated: 言えるものなら言ってみろ, say it if you can (I bet you can't). That is a challenge, so it is rude outside a joke or a fight.",
    ],
    notes: ["A plain 〜なら or 〜たら leaves the possibility open. ものなら tells the listener you don't expect it to happen."],
    match: { before: [all(dictionaryForm, (t) => t.s.endsWith("る"))], blank: [word("もの", "もん"), aux("だ", "なら")], after: [not(word("ば"))] },
    prefer: [9101479, 206521, 1097661],
    skip: [106101, 188196],
    choices: ["ものの", "ものだから", "ばかりに"],
  },
  {
    slug: "you-mono-nara",
    title: "〜(よ)うものなら",
    meaning: "if one dared to …; if … were ever to happen",
    formation: ["Verb volitional form + ものなら, bad result"],
    explanation: [
      "Volitional form + ものなら warns that even one instance of something would bring trouble: 一言でも文句を言おうものなら、大騒ぎになる, breathe one word of complaint and there'll be an uproar. The speaker is stressing how severe the reaction is, often with some exaggeration.",
      "What follows is always an unwelcome result, not a request or something good. Despite the volitional form, nobody has to intend the action: 遅れようものなら means \"if you're ever late\".",
    ],
    notes: ["Compare 〜ものなら after a potential verb: 行けるものなら is \"if only I could go\", 行こうものなら is \"if I so much as went\"."],
    match: { before: [aux("う")], blank: [word("もの", "もん"), aux("だ", "なら")] },
    prefer: [12508727, 11056128, 81132, 2030666],
    choices: ["ものの", "ばかりに", "ものだから"],
  },
  {
    slug: "tadashi",
    title: "ただし",
    meaning: "however; provided that; the catch is …",
    formation: ["Statement。ただし、 + condition or exception"],
    explanation: [
      "ただし starts a new sentence that limits the one before it. You make a general statement, then add the condition, exception or warning that goes with it: 入場は無料です。ただし、予約が必要です, entry is free; however, you need to book.",
      "It is a slightly formal word, at home in rules, notices, contracts and instructions. The sentence often ends in a requirement or a limit, such as 〜に限る or 〜が必要です.",
    ],
    notes: ["しかし contrasts two facts of equal weight. ただし keeps the first statement true and attaches small print to it, so it can't replace しかし in \"I studied hard, but I failed\"."],
    match: { blank: [all(pos("接続詞"), word("ただし", "但し"))] },
    en: /however|only|that is/i,
    prefer: [11003499, 868230, 85587, 203649, 76578, 75150, 351868],
    skip: [74319, 942819, 76579, 993878],
    choices: ["したがって", "たとえば", "それとも"],
  },
  {
    slug: "shitagatte",
    title: "したがって",
    meaning: "therefore; consequently",
    formation: ["Reason。したがって、 + conclusion"],
    explanation: [
      "したがって opens a sentence that follows logically from the one before: 雨の日が続いた。したがって、野菜の値段が上がった, there was a run of rainy days; consequently, vegetable prices went up. It suits reports, essays and arguments.",
      "It presents a conclusion, not a feeling. A personal request or invitation after it sounds odd; use だから or ですから for those.",
    ],
    notes: ["It is also written 従って. Don't mix it up with 〜にしたがって after a noun or verb, which means \"in accordance with\" or \"as … changes\"."],
    match: { blank: [all(pos("接続詞"), word("したがって", "従って"))] },
    prefer: [216172, 142780, 216175, 216174],
    // A joke syllogism (its conclusion doesn't follow).
    skip: [913496],
    choices: ["ところが", "ただし", "なぜなら"],
  },
  {
    slug: "sunawachi",
    title: "すなわち",
    meaning: "that is; namely; in other words",
    formation: ["Expression + すなわち + the same thing in other words", "Sentence。すなわち、 + restatement"],
    explanation: [
      "すなわち puts an equals sign between two expressions. The second one explains, defines or pins down the first: 日本の首都、すなわち東京, the capital of Japan, that is, Tokyo. It often follows a date or number: 三日後、すなわち金曜日に, three days from now, namely on Friday.",
      "It is formal and belongs mostly to writing and speeches. The kanji spelling 即ち is rare.",
    ],
    notes: ["つまり covers the same ground in everyday speech, and can also sum up a long story (\"so what you mean is …\"). すなわち is for exact equivalents, not loose summaries."],
    match: { blank: [word("すなわち", "即ち")] },
    en: /that is|namely|in other words/i,
    prefer: [214578, 115063, 100707, 101923, 124890, 156665, 205579, 198525],
    // 6832896 says 要するに and すなわち together; the others misread 2日 and 10日.
    skip: [6832896, 205590, 221571, 89999],
    choices: ["ところが", "ただし", "さらに"],
  },
  {
    slug: "mushiro",
    title: "むしろ",
    meaning: "rather; if anything",
    formation: ["A + より(も) + むしろ + B", "A + というより(は) + むしろ + B", "Verb dictionary form + くらいなら + むしろ + B"],
    explanation: [
      "むしろ weighs two things and picks the second as the better choice or the more accurate description. The rejected one is usually marked with より: コーヒーよりむしろお茶が飲みたい, I'd rather have tea than coffee. To correct a description, use というより: 寒いというより、むしろ涼しい, it's cool rather than cold.",
      "The first option can stay unspoken. Then むしろ means \"if anything\", often overturning what the listener assumes: 迷惑？むしろうれしいよ, a bother? If anything, I'm glad.",
    ],
    notes: ["かえって also overturns an expectation, but it needs an action or situation that produced the opposite result. むしろ only compares."],
    match: { blank: [all(pos("副詞"), word("むしろ"))] },
    en: /\brather\b|if anything|not so much/i,
    prefer: [1168428, 196479, 11038475, 168873, 114363, 79806, 203726, 111291],
    // 一人 misread.
    skip: [158823],
    choices: ["せめて", "まさか", "とうてい"],
  },
  {
    slug: "kaette",
    title: "かえって",
    meaning: "on the contrary; all the more (against expectation)",
    formation: ["Action or situation + (と / て / ので …) + かえって + opposite result"],
    explanation: [
      "かえって says that something had the opposite effect from the one intended or expected: 薬を飲んだら、かえって具合が悪くなった, I took medicine, but it actually made me feel worse. The first part gives the action or situation, and かえって goes just before the surprising outcome.",
      "The outcome is often bad, as when help turns into a nuisance, but not always. 欠点があるから、かえって好きだ means you like someone all the more because of their faults, when you'd expect less.",
    ],
    notes: [
      "It doesn't mean \"on the contrary\" as a reply that denies what someone said. It describes a result that backfires or reverses.",
      "The adverb is usually written in kana (the kanji is 却って). It is a different word from 帰って, \"going home\".",
    ],
    match: { blank: [all(pos("副詞"), word("かえって", "却って"))] },
    en: /all the (more|better)|instead|rather/i,
    prefer: [182622, 118875, 204230, 150824, 191341, 2241904, 118234, 1821920],
    choices: ["せめて", "まさか", "めったに"],
  },
  {
    slug: "semete",
    title: "せめて",
    meaning: "at least (if nothing more)",
    formation: ["せめて + amount or thing (+ くらい / だけでも / は) + wish, request or 〜べきだ"],
    explanation: [
      "せめて names the minimum the speaker would settle for. The ideal is out of reach, so \"at least give me this\": せめて一日だけでも休みたい, I'd like a break, even if it's only for one day.",
      "Because it carries that wish, the sentence nearly always ends in 〜たい, 〜てほしい, 〜てください, 〜ばいいのに, 〜べきだ or the like. The minimum itself is often marked with くらい, だけでも or は.",
    ],
    notes: ["少なくとも is also \"at least\", but it's a neutral estimate of a number or fact: 少なくとも百人いた, there were at least a hundred people. せめて doesn't fit there, since nobody is wishing for anything."],
    match: { blank: [all(pos("副詞"), word("せめて"))] },
    en: /at least|at the very least/i,
    prefer: [213995, 11344699, 215918, 213996, 10999751, 9009717, 177088, 75134],
    // 十分 and 茶葉 misread; 774813 has faulty English.
    skip: [213997, 9975285, 774813],
    choices: ["せいぜい", "かえって", "まさか"],
  },
  {
    slug: "sasuga",
    title: "さすが",
    meaning: "as expected (of someone so good); even so, really",
    formation: ["さすが(は) + person or thing admired", "さすが(に) … だけあって / だけのことはある", "さすがに + clause"],
    explanation: [
      "On its own, さすが is praise. Someone has lived up to their reputation: さすが先生, just what I'd expect from you, sir. It pairs well with だけあって or だけのことはある, which name the reason: さすがプロだけあって、うまい, she's good, as you'd expect of a professional.",
      "さすがに is an adverb that says a limit has been reached. However patient, tough or tolerant you are, this much has the natural effect: 三日も寝ていないので、さすがに疲れた, I haven't slept for three days, so even I'm tired now.",
    ],
    notes: [
      "さすが is about living up to a good name, so it doesn't work for bad expectations: for \"late, as expected\" say やっぱり.",
      "Telling a superior さすがです is common, but some people feel it sounds as if you are grading them.",
    ],
    match: [
      { blank: [all(pos("副詞"), word("さすが", "流石")), word("に")] },
      { blank: [all(pos("副詞"), word("さすが", "流石"))], after: [not(any(word("に"), word("は"), word("だ")))] },
    ],
    en: /as expected|as you would expect/i,
    prefer: [10623416, 2485597, 216826, 113655, 75513, 216824, 11022996, 76699],
    // 11001532 mistranslates さすがに as "as expected".
    skip: [10993938, 10993930, 11001532],
    choices: ["せめて", "まさか", "めったに"],
  },
  {
    slug: "masaka",
    title: "まさか",
    meaning: "surely not; never thought that …",
    formation: ["まさか + … とは / なんて + 思わなかった", "まさか + … ないだろう / ないよね", "まさか！"],
    explanation: [
      "まさか marks something as unthinkable. When it has already happened, the pattern is まさか … とは思わなかった: まさか雪が降るとは思わなかった, I never imagined it would snow. なんて can replace とは in casual speech.",
      "When you only suspect it, まさか goes with a negative guess, 〜ないだろう, 〜ないでしょうね or 〜じゃないよね: まさか忘れたんじゃないよね, don't tell me you've forgotten. Said alone, まさか！ is \"No way!\"",
    ],
    notes: ["まさかの時 is a set phrase for \"an emergency, a rainy day\"."],
    match: { blank: [all(pos("副詞"), word("まさか"))], after: [not(any(word("の"), pos("記号")))] },
    en: /never thought|don't tell me|surely|didn't (think|expect)/i,
    prefer: [10811024, 11427733, 890120, 195682, 10906765, 1015596, 3199779, 195666],
    choices: ["せめて", "せっかく", "ようやく"],
  },
  {
    slug: "issou",
    title: "いっそう / なお",
    meaning: "even more; all the more; still more",
    formation: ["いっそう + verb / adjective", "なお + adjective", "なおいっそう, よりいっそう (stronger)"],
    explanation: [
      "Both words raise a degree that was already high. いっそう (一層) works with changes and with adjectives: 風がいっそう強くなった, the wind got even stronger. A reason often comes first, giving \"all the more because …\": 褒められたので、いっそう頑張った, I was praised, so I tried all the harder.",
      "なお does the same mainly in front of adjectives: 早ければなおいい, if it's early, so much the better. なお悪いことに is a set opener, \"to make matters worse\". The two can be stacked as なおいっそう for emphasis.",
    ],
    notes: [
      "もっと is the everyday word and works in requests (もっとください). いっそう and なお are more formal and don't mean \"some more\" of a thing.",
      "At the start of a sentence, なお、 is something else: a formal \"please also note that …\". With 今, 今なお means \"even now\".",
    ],
    match: [
      { blank: [all(pos("副詞"), word("いっそう", "一層"))] },
      { blank: [word("なお")], after: [pos("形容詞")] },
    ],
    en: /all the (more|better|harder)|\beven\b|still/i,
    prefer: [104518, 189560, 200610, 101356, 234309, 103675, 103049, 179078],
    // The English of 191494 has a typo.
    skip: [191494],
    choices: ["せめて", "めったに", "少しも"],
  },
  {
    slug: "douse",
    title: "どうせ",
    meaning: "anyway; in any case (it makes no difference)",
    formation: ["どうせ + 〜だろう / 〜んだ / negative", "どうせ + 〜なら, advice or wish"],
    explanation: [
      "どうせ says the outcome is already settled, so effort or hope is pointless: どうせ間に合わないよ, we won't make it anyway. The tone is resigned, sulky or dismissive, and it often goes with だろう, んだ or a negative.",
      "With なら it turns positive. Since the thing is going to happen in any case, do it properly: どうせ買うなら、いいものを買おう, if we're going to buy one anyway, let's get a good one.",
    ],
    notes: ["Aimed at someone else, どうせ can hurt: どうせ失敗するよ tells them you've already given up on them. For a neutral \"anyway\" that changes the subject, use とにかく or ところで."],
    match: { blank: [all(pos("副詞"), word("どうせ"))] },
    en: /anyway|anyhow|at all/i,
    prefer: [11018157, 10529467, 201388, 9734134, 1624944, 11058217, 201387, 201385],
    // 明後日 read too formally.
    skip: [2354275],
    choices: ["まさか", "さすが", "いっそう"],
  },
  {
    slug: "sekkaku",
    title: "せっかく",
    meaning: "after all that trouble; (a waste of) a precious chance",
    formation: ["せっかく + 〜のに", "せっかく + 〜(だ)から / 〜なら", "せっかくの + Noun"],
    explanation: [
      "せっかく says that effort, kindness or a rare chance went into something, so it ought not to be wasted. With のに, it was wasted: せっかく料理を作ったのに、誰も来なかった, I went to the trouble of cooking, and nobody came.",
      "With から, you make the most of it: せっかく来たんだから、ゆっくりしていって, you've come all this way, so stay a while. Before a noun, use せっかくの: せっかくの休み, a precious day off.",
    ],
    notes: ["せっかくですが is a polite way to begin turning something down: it recognises the other person's kindness before the refusal."],
    match: { blank: [all(pos("副詞"), word("せっかく", "折角"))] },
    en: /even though|despite|though|all the way|effort/i,
    prefer: [9431991, 214039, 10771189, 957547, 142060, 214041, 74338, 214036],
    // 一歩 misread; the English of 1175224 has a typo.
    skip: [214038, 1175224],
    choices: ["どうせ", "いっそう", "めったに"],
  },
  {
    slug: "sore-demo",
    title: "それでも",
    meaning: "even so; still; nevertheless",
    formation: ["Statement。それでも、 + unexpected result", "Clause + が / けど、それでも + clause"],
    explanation: [
      "それでも accepts what was just said, then says that something holds in spite of it: 何度も失敗した。それでも、あきらめなかった, I failed again and again. Even so, I didn't give up.",
      "It is literally \"even with that\". You can put it at the start of a sentence or after が or けど, where it strengthens the \"but\": 高いけど、それでも欲しい, it's expensive, but I still want it.",
    ],
    notes: ["でも and しかし simply contrast. それでも says that the first fact should have changed things and didn't. それでは and それなら, which look similar, mean \"in that case\"."],
    match: { blank: [word("それでも")] },
    en: /even so|nevertheless|\bstill\b|anyway|all the same|\byet\b/i,
    prefer: [1144138, 11931036, 8944400, 10987893, 10569651, 205748, 100760, 94956],
    choices: ["だから", "それなら", "そのうえ"],
  },
  {
    slug: "toutei",
    title: "とうてい〜ない",
    meaning: "cannot possibly; no way that …",
    formation: ["とうてい + potential verb, negative", "とうてい + 〜とは思えない / 言えない", "とうてい + 無理 / 不可能"],
    explanation: [
      "とうてい (到底) announces a flat impossibility: whatever you try, it can't be done. 一人ではとうてい運べない, I couldn't possibly carry it alone. It needs a negative after it, usually a potential verb, or a word that is negative in itself such as 無理 or 不可能.",
      "とうてい … とは思えない and とうてい … とは言えない reject an idea outright: とうてい本当だとは思えない, I can't possibly believe it's true.",
    ],
    notes: ["とても〜ない can mean the same and is more conversational. 必ずしも〜ない is much weaker, \"not necessarily\", and めったに〜ない is about how often, \"rarely\"."],
    match: { blank: [all(pos("副詞"), word("とうてい", "到底"))] },
    prefer: [10669732, 159657, 232950, 162006, 102403, 87887, 116204, 3480761],
    choices: ["必ずしも", "めったに", "せめて"],
  },
  {
    slug: "seizei",
    title: "せいぜい",
    meaning: "at most; at best",
    formation: ["せいぜい + amount + だ / だろう / くらいだ", "せいぜい + amount + しか〜ない", "せいぜい + Noun + だ"],
    explanation: [
      "せいぜい sets a generous upper limit and implies that it isn't much: 遅れてもせいぜい五分だ, even if we're late, it'll be five minutes at most. It often pairs with くらい, だけ or しか〜ない, all of which underline how small the amount is.",
      "With a quality instead of a number it is \"at best\": せいぜい三位だろう, third place at best, I'd say.",
    ],
    notes: [
      "It is the opposite end from 少なくとも (at least), and not to be confused with せめて, the least you would be happy with.",
      "Before a verb it can also mean \"as much as you can\": せいぜい頑張ってください. That often sounds sarcastic today, so be careful with it.",
    ],
    match: { blank: [all(pos("副詞"), word("せいぜい", "精々"))] },
    en: /at (the )?(most|best)|not more than/i,
    prefer: [2520536, 169582, 196673, 92660, 78114, 164394, 113288, 221611],
    // "Make the best of", the other sense; and 数日 misread.
    skip: [169577, 160233, 214076, 180098],
    choices: ["少なくとも", "せめて", "かえって"],
  },
];
