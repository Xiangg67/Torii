import {
  all,
  any,
  aux,
  base,
  END,
  noun,
  not,
  particle,
  pos,
  verb,
  word,
  type Pred,
  type Tok,
} from "../../../scripts/content/grammarEngine";
import { dictionaryForm, ta, te, textOf, type GrammarSource } from "../source";

const questionWord = word("誰", "だれ", "何", "どれ", "どこ", "どっち", "どちら");
/** A verb's form before ない (行か, 食べ). */
const beforeNai: Pred = (t) => t.pos === "動詞" && t.form.startsWith("未然");
/** The た or だ of a verb's た-form. The tokeniser gives the だ of 飲んだ the same base as the だ of 学生だ, so check for a verb before it. */
const past: Pred = any(ta, aux("だ", "だ"));
/** と after a quotation or a thought. */
const quoting = particle("と", "格助詞");
const plainVerb: Pred = (t) => t.pos === "動詞" && t.form === "基本形";
const no: Pred = all(pos("名詞", "非自立"), word("の"));
const koto: Pred = all(pos("名詞", "非自立"), word("こと", "事"));
const hou: Pred = all(pos("名詞", "非自立"), word("ほう", "方"));
const closing: Pred = (t) => t.pos === "記号" || (t.pos === "助詞" && ["よ", "わ", "ね"].includes(t.s));
/** The same ending with other verbs in place of the answer's. */
const swap = (from: string, to: string[]) => (answer: Tok[]) => to.map((s) => textOf(answer).replace(from, s));

export const points: GrammarSource[] = [
  {
    slug: "ga-subject",
    title: "が (subject)",
    meaning: "marks who or what does something, or is something",
    formation: ["Noun + が + verb / adjective", "Question word (誰, 何, どれ, どこ …) + が"],
    explanation: [
      "が marks the subject: the person or thing that does the action or fits the description. It answers the question \"who?\" or \"which one?\". 誰が来ましたか (who came?) is answered with 田中さんが来ました (Mr Tanaka came).",
      "は and が can both stand next to the subject, but they point the listener to different places. は says \"you know who I'm talking about; here is what I have to say\". が says that the noun itself is the news. So 私は払います is \"I'll pay (as for me)\", while 私が払います is \"I'm the one who'll pay\".",
      "が is also the natural choice when something appears or happens for the first time: 雨が降っています, it's raining.",
    ],
    notes: ["A question word can't be a topic, because nobody knows yet who or what it is. That's why it's always 誰が or 何が, never 誰は or 何は."],
    match: [
      { before: [questionWord], blank: [particle("が", "格助詞")] },
      { before: [noun], blank: [particle("が", "格助詞")], after: [verb, any(aux("た"), aux("ます")), any(aux("た"), (t) => t.pos === "記号")] },
    ],
    en: /^(who|what|which|where|I'll|my)\b/i,
    choices: (answer, sentence) => {
      const previous = sentence[sentence.indexOf(answer[0]) - 1];
      return previous && questionWord(previous) ? ["は", "を", "へ"] : ["を", "で", "へ"];
    },
    prefer: [1533172, 167425, 10014750, 10915072, 172217, 10610345, 4344738, 3573655],
  },
  {
    slug: "plain-negative",
    title: "〜ない",
    meaning: "doesn't, won't (plain negative of verbs)",
    formation: [
      "Group 1 (う-verbs): the last kana changes to the あ row + ない (行く → 行かない, 飲む → 飲まない)",
      "Verbs ending in 〜う: う → わ + ない (買う → 買わない)",
      "Group 2 (る-verbs): drop る + ない (食べる → 食べない)",
      "する → しない, 来る → 来ない (こない); ある → ない",
    ],
    explanation: [
      "So far you've used the polite forms. Japanese also has plain forms, used with friends and family, in diaries and in most writing. ない is the plain partner of ません: 行きません and 行かない both mean \"(I) don't go\" or \"(I) won't go\". Only the politeness differs. The plain partner of 行きます is the dictionary form, 行く.",
      "You already know this form from 〜ないでください: 忘れないでください is built on 忘れない. On its own at the end of a sentence it's a complete plain statement: 肉は食べない, I don't eat meat.",
    ],
    notes: [
      "Group 2 verbs always end in an い-row or え-row kana + る, such as 見る and 食べる. A few Group 1 verbs look the same, so learn them one by one: 帰る → 帰らない, 入る → 入らない, 知る → 知らない.",
      "Plain forms also appear inside polite sentences, before words like 〜と思います (I think that …). You need them even if you always speak politely.",
    ],
    match: { before: [beforeNai], blank: [aux("ない", "ない")], after: [END] },
    en: /\b(don't|doesn't|won't|never|not|no)\b/i,
    choices: ["なかった", "たい", "た"],
    prefer: [11910437, 114855, 9699016, 5076120, 221379, 13209182, 10335216, 109658],
  },
  {
    slug: "plain-past",
    title: "〜た",
    meaning: "did (plain past of verbs)",
    formation: [
      "Verb て-form with て → た (食べて → 食べた, 行って → 行った)",
      "Verb て-form with で → だ (飲んで → 飲んだ, 泳いで → 泳いだ)",
    ],
    explanation: [
      "The plain past is the て-form with its last vowel changed: て becomes た, and で becomes だ. If you can say 買って, you can say 買った (bought); 読んで gives you 読んだ (read).",
      "It means the same as 〜ました but without the politeness. 昨日、本を読んだ and 昨日、本を読みました both mean \"I read a book yesterday\". The first suits a friend or a diary, the second a colleague or a stranger.",
    ],
    notes: ["You've already met this form in 〜た後で and 〜たり."],
    match: { before: [(t) => t.pos === "動詞" && t.form.startsWith("連用")], blank: [past], after: [END] },
    en: /^(?!.*\?)/,
    choices: (answer) => [answer[0].s === "だ" ? "で" : "て", "ない", "ます"],
    prefer: [155716, 12508662, 202035, 154920, 8937779, 1171169, 157646, 156661],
  },
  {
    slug: "plain-past-negative",
    title: "〜なかった",
    meaning: "didn't (plain past negative of verbs)",
    formation: ["Verb ない-form, ない → なかった (行かない → 行かなかった, 食べない → 食べなかった)"],
    explanation: [
      "ない changes in the same way as an い-adjective: drop the い and add かった. So 行かない (don't go) becomes 行かなかった (didn't go). It's the plain partner of 〜ませんでした.",
      "The verb in front stays exactly as it was before ない. 何も言わない is \"(he) says nothing\"; 何も言わなかった is \"(he) said nothing\".",
    ],
    match: { before: [beforeNai], blank: [aux("ない", "なかっ"), ta], after: [END] },
    en: /\b(didn't|did not|nobody|no one|nothing|never)\b/i,
    choices: ["ない", "たい", "た"],
    prefer: [10213385, 9241065, 3357739, 2772352, 210954, 135995, 98851, 11029680],
  },
  {
    slug: "kedo",
    title: "〜けど",
    meaning: "but, although (casual)",
    formation: ["Plain form + けど", "Noun / な-adjective + だ + けど", "Polite です / ます + けど"],
    explanation: [
      "けど joins two clauses that pull in different directions: 高いけど、買う, it's expensive, but I'll buy it. It comes at the end of the first clause, so in writing the comma follows it.",
      "It means the same as the が you learned for \"but\". が sounds more formal; けど is what you'll hear in everyday talk. The longer forms けれど and けれども are a little more careful.",
      "けど also softens an opening, with no real contrast: すみませんけど、駅はどこですか, excuse me, (but) where is the station?",
    ],
    notes: ["After a noun or a な-adjective in the plain form, don't forget だ: 静かだけど, not 静かけど."],
    accept: { けど: ["けれど", "けれども", "が"] },
    match: { blank: [particle("けど", "接続助詞")] },
    en: /\b(but|although|though)\b/i,
    choices: ["から", "ので", "と"],
    prefer: [10472597, 8659832, 11584458, 13115817, 10163353, 8724562, 11505611, 8645500],
  },
  {
    slug: "yo",
    title: "〜よ",
    meaning: "I'm telling you; you know (gives the listener information)",
    formation: ["Sentence + よ", "Noun / な-adjective + だ + よ (plain)"],
    explanation: [
      "よ at the end of a sentence says \"here's something you may not know\" or \"please take note\". Use it to point something out, to warn or to reassure: 財布が落ちましたよ, your wallet fell (you know).",
      "Compare it with ね. ね assumes that you and the listener see it the same way and asks for agreement; よ hands over information the listener doesn't have. いい店ですね is \"nice place, isn't it?\", while いい店ですよ is \"it's a good place (trust me)\".",
      "English rarely has a word for よ, so it usually disappears in translation.",
    ],
    notes: ["Adding よ to things the listener plainly knows already, or to every sentence, can sound pushy."],
    match: { blank: [particle("よ", "終助詞")], after: [END] },
    en: /^(?!let's)(?!.*\?)/i,
    choices: ["か", "を", "に"],
    prefer: [5845189, 11870823, 3638421, 3361447, 11984028, 182481, 11457370, 10131768],
  },
  {
    slug: "n-desu",
    title: "〜んです",
    meaning: "it's that …; explains, or asks for an explanation",
    formation: ["Plain verb / い-adjective + んです", "Noun / な-adjective + な + んです"],
    explanation: [
      "んです presents a sentence as the explanation behind something. If a friend asks why you look tired, 仕事が多いんです says \"it's that I have a lot of work\". 仕事が多いです would only state a fact, with no link to the question.",
      "In a question, んですか asks for the story behind what you see or hear: どうしたんですか, what's the matter? It shows more interest than a plain 〜ますか.",
      "What comes before んです is always plain, because です already makes the sentence polite: 行くんです, never 行きますんです. After a noun or a な-adjective, add な: 休みなんです.",
    ],
    notes: ["んです is the spoken form of のです, which you'll see in writing. Among friends it becomes んだ, or の in questions."],
    accept: { んです: ["のです"] },
    match: [
      { before: [plainVerb], blank: [all(pos("名詞", "非自立"), word("ん")), aux("です", "です")] },
      { before: [verb, past], blank: [all(pos("名詞", "非自立"), word("ん")), aux("です", "です")] },
      { before: [aux("だ", "な")], blank: [all(pos("名詞", "非自立"), word("ん")), aux("です", "です")] },
    ],
    choices: (_answer, sentence) => (sentence.some(aux("だ", "な")) ? ["です", "ます", "でした"] : ["ます", "ました", "でした"]),
    prefer: [12486167, 8065004, 11453669, 202721, 213258, 148178, 9365200, 12957291],
  },
  {
    slug: "no-nominalizer",
    title: "〜の (nominaliser)",
    meaning: "…ing: turns a verb phrase into a noun",
    formation: ["Plain verb + の + が / は / を"],
    explanation: [
      "Particles such as が, は and を need a noun in front of them. To put a whole action there, add の to the plain verb: 泳ぐ (to swim) becomes 泳ぐの (swimming), and then 泳ぐのが好きです, I like swimming.",
      "The phrase can be as long as you like: 朝早く起きるのは大変です, getting up early in the morning is hard.",
      "Use の, not こと, when you see, hear, wait for or help with an action: 友達が来るのを待っています, I'm waiting for my friend to come.",
    ],
    notes: ["The next point, こと, does a similar job. After 好き, 嫌い, 上手 and 下手, の is the more common choice in speech."],
    match: [
      { before: [plainVerb], blank: [no, particle("が", "格助詞")] },
      { before: [plainVerb], blank: [no, particle("を", "格助詞")] },
      { before: [plainVerb], blank: [no, particle("は", "係助詞")], after: [not(questionWord)] },
    ],
    en: /\b(\w+ing|to \w+|saw|heard)\b/i,
    choices: (answer) => {
      const p = answer[answer.length - 1].s;
      return [p, "のに", "ので"];
    },
    prefer: [152800, 189827, 192422, 189063, 184446, 148554, 119628, 96010],
  },
  {
    slug: "koto-nominalizer",
    title: "〜こと",
    meaning: "…ing, to …: the act of doing something",
    formation: ["Plain verb + こと + が / は / を …", "Noun + は + plain verb + ことです"],
    explanation: [
      "こと literally means \"thing\" or \"matter\". After a plain verb it turns the action into a noun, just as の does: 本を読むことは大切です, reading books is important.",
      "The two overlap a lot, but only こと works right before です. When you say what a hobby, a dream or a job is, use こと: 趣味は絵をかくことです, my hobby is drawing pictures. With の, のです would be heard as the explaining んです.",
      "こと sounds a little more abstract and formal than の, so it's common in writing. It also forms part of many fixed patterns you'll meet next, such as 〜たことがある.",
    ],
    match: { before: [plainVerb], blank: [koto], after: [any(aux("です", "です"), aux("だ", "だ")), END] },
    require: (toks) => toks.some((t, i) => t.s === "は" && ["趣味", "夢", "仕事", "目標", "望み"].includes(toks[i - 1]?.s ?? "")),
    en: /\b(hobby|dream|work|job|aim|goal|wish)\b/i,
    choices: ["とき", "ため", "ところ"],
    prefer: [163365, 162576, 6013, 10285637, 163573, 162520, 148467, 117240],
  },
  {
    slug: "to-omou",
    title: "〜と思う",
    meaning: "I think that …",
    formation: ["Plain form + と思う / と思います", "Noun / な-adjective + だ + と思う"],
    explanation: [
      "Put a complete thought in the plain form, then add と思います: 雨が降ると思います, I think it'll rain. と works like quotation marks around the thought.",
      "The thought itself stays plain even when you're being polite; only 思います shows the politeness. After a noun or a な-adjective, keep the だ: 便利だと思います, I think it's convenient.",
      "For \"I don't think …\", Japanese usually makes the thought negative rather than the thinking: 来ないと思います, I don't think he'll come.",
    ],
    notes: ["と思う at the end of a statement is about your own opinion. For what someone else thinks, use と思っている: 彼は高いと思っています, he thinks it's expensive."],
    match: [
      { before: [not(aux("う"))], blank: [quoting, all(base("思う"), dictionaryForm)], after: [closing] },
      { before: [not(aux("う"))], blank: [quoting, all(base("思う"), word("思い")), aux("ます", "ます")], after: [closing] },
    ],
    en: /\bI (think|believe|suppose|guess|reckon)\b/i,
    choices: (answer) => (textOf(answer).endsWith("ます") ? ["と言います", "を思います", "と聞きます"] : ["と言う", "を思う", "と聞く"]),
    prefer: [113422, 171704, 103320, 8887768, 9089404, 10905821, 10098417, 228262],
  },
  {
    slug: "to-iu-say",
    title: "〜と言う",
    meaning: "say that …",
    formation: ["Plain form + と言う (reported speech)", "「…」 + と言う (exact words)"],
    explanation: [
      "と marks what someone says. To report it in your own words, put the message in the plain form: 田中さんは来ると言いました, Mr Tanaka said that he would come. For the exact words, use quotation marks: 「行きます」と言いました.",
      "The tense inside the message doesn't shift as it does in English. She said \"I'm busy\" becomes 忙しいと言いました, with the present 忙しい, although English says \"she said she was busy\".",
      "と言っていました is very common when you pass on what someone told you: 明日は休むと言っていました, he said he's taking tomorrow off.",
    ],
    match: [
      { blank: [quoting, all(base("言う"), word("言っ")), ta], after: [END] },
      { blank: [quoting, all(base("言う"), word("言っ")), te], after: [base("いる")] },
      { blank: [quoting, all(base("言う"), word("言い")), aux("ます", "まし"), aux("た")], after: [END] },
    ],
    en: /\bsa(id|ys)\b/i,
    choices: (answer) => (answer[1].s === "言い" ? swap("言い", ["思い", "聞き", "書き"])(answer) : swap("言っ", ["思っ", "聞い", "書い"])(answer)),
    prefer: [113458, 12954953, 8576463, 10906782, 10937154, 13569160, 9032725, 2368403],
  },
  {
    slug: "to-iu-named",
    title: "〜という",
    meaning: "called …; named …",
    formation: ["Name + という + noun", "何 + という + noun (what is … called?)"],
    explanation: [
      "という between a name and a noun means \"called\": さくらという店, a shop called Sakura. The name comes first and the kind of thing second, the reverse of English.",
      "It suggests that you or the listener may not know the name. You would say 東京 for Tokyo, but 小川という町 (a town called Ogawa) for a place the listener may not have heard of.",
      "To ask for a name, use 何という (read なんという): これは何という料理ですか, what is this dish called?",
    ],
    notes: ["This という is normally written in kana. In casual speech it shortens to っていう or って."],
    accept: { という: ["っていう"] },
    match: { before: [any(noun, word("さん"))], blank: [word("という")], after: [any(noun, word("茶色い"))] },
    en: /\b(called|named|name|certain|what's that|a Mr)\b/i,
    choices: ["のような", "といって", "についての"],
    prefer: [1053426, 2395033, 225522, 3481397, 80069, 229722, 225196, 211000],
    skip: [2238226],
  },
  {
    slug: "ta-koto-ga-aru",
    title: "〜たことがある",
    meaning: "have done … before (experience)",
    formation: ["Verb た-form + ことがある / ことがあります", "Negative: Verb た-form + ことがない / ことがありません"],
    explanation: [
      "This pattern says that something has happened at least once in your life: すしを食べたことがあります, I've eaten sushi before. Literally, \"the thing of having eaten sushi exists\".",
      "The verb is always in the た-form. To say \"never\", make ある negative and leave the た-form alone: 雪を見たことがない, I've never seen snow.",
      "It's about experience, not about when something happened. If you name a definite recent time, such as 昨日 (yesterday), use the ordinary past instead: 昨日すしを食べました.",
    ],
    match: [
      { before: [verb, past], blank: [koto, particle("が"), all(base("ある"), word("ある"))] },
      { before: [verb, past], blank: [koto, particle("が"), all(base("ある"), word("あり")), aux("ます", "ます")] },
      { before: [verb, past], blank: [koto, particle("が"), all(base("ない"), word("ない"))] },
      { before: [verb, past], blank: [koto, particle("が"), all(base("ある"), word("あり")), aux("ます", "ませ"), aux("ん")] },
    ],
    en: /\b(ever|never|before|once|have|has|haven't|I've|he's|she's)\b/i,
    choices: (answer) => {
      const text = textOf(answer);
      return [text.replace(/こと|事/, "もの"), text.replace("が", "を"), /ます|ません/.test(text) ? "ほうがいいです" : "ほうがいい"];
    },
    prefer: [141003, 1171019, 10910964, 1533039, 3460693, 12144406, 9938113, 10086095],
  },
  {
    slug: "ta-hou-ga-ii",
    title: "〜たほうがいい",
    meaning: "had better …; should … (advice)",
    formation: ["Verb た-form + ほうがいい (+ です / よ)", "Negative: Verb ない-form + ほうがいい"],
    explanation: [
      "Use this to give advice: 早く寝たほうがいいですよ, you should go to bed early. ほう means \"side\" or \"option\", so the idea is \"the option of doing it is better\".",
      "The verb is in the た-form, but the advice is about now or the future. For advice against something, use the ない-form: 行かないほうがいい, you'd better not go.",
    ],
    notes: ["This is fairly direct advice, suggesting that things may go badly otherwise. Adding よ or と思います makes it sound friendlier.", "ほう is also written 方."],
    match: { before: [verb, past], blank: [hou, particle("が"), any(word("いい"), word("よい"))] },
    en: /\b(should|better|ought)\b/i,
    choices: ["ことがある", "ところがいい", "ものがいい"],
    prefer: [214871, 193199, 150940, 3366998, 177259, 190878, 10642160, 172832],
  },
  {
    slug: "node",
    title: "〜ので",
    meaning: "because …, so …",
    formation: ["Plain verb / い-adjective + ので", "Noun / な-adjective + な + ので", "Polite ます / です + ので (more formal)"],
    explanation: [
      "ので gives a reason, and the result follows: 熱があるので、今日は休みます, I have a fever, so I'm staying home today.",
      "It means the same as から but sounds softer and more objective: you present the reason as a circumstance rather than arguing your case. That makes ので a good choice for apologies, requests and work.",
      "Before ので, a noun or a な-adjective takes な: 雨なので, because it's raining. With から it would be 雨だから.",
    ],
    accept: { 11021419: ["から"], 10984930: ["から"], 100595: ["から"], 10901544: ["から"], 147894: ["から"], 83964: ["から"] },
    match: { blank: [particle("ので", "接続助詞")] },
    en: /\b(because|so|since|as)\b/i,
    choices: ["のに", "けど", "なら"],
    prefer: [11021419, 10984930, 100595, 171523, 10901544, 147894, 8596349, 83964],
    readings: { 8596349: { 今: "いま" } },
  },
  {
    slug: "noni",
    title: "〜のに",
    meaning: "even though, despite",
    formation: ["Plain verb / い-adjective + のに", "Noun / な-adjective + な + のに"],
    explanation: [
      "のに says that the result isn't what you would expect: 薬を飲んだのに、治りません, even though I took medicine, I'm not getting better.",
      "けど simply contrasts two facts. のに adds a feeling: surprise, disappointment or a complaint that things didn't turn out as they should have.",
      "Both halves are facts. Don't follow のに with a request, an invitation or a plan: for \"it's expensive, but let's buy it\", say 高いけど、買いましょう.",
    ],
    notes: ["As with ので, a noun or a な-adjective takes な: 日曜日なのに, even though it's Sunday.", "のに can also end a sentence, leaving the disappointment unsaid: 待っていたのに, and I was waiting for you, too …"],
    match: [
      { blank: [particle("のに", "接続助詞")] },
      { before: [aux("だ", "な")], blank: [no, particle("に", "格助詞")] },
    ],
    en: /\b(though|although|but|despite)\b/i,
    choices: ["ので", "から", "と"],
    prefer: [10899828, 2759310, 1170393, 11273472, 149151, 11006148, 11033364, 3169741],
    // 10901668: 夜中 comes out as やちゅう.
    skip: [1179403, 10901668],
  },
  {
    slug: "shi",
    title: "〜し",
    meaning: "and what's more; lists facts or reasons",
    formation: ["Plain verb / い-adjective + し", "Noun / な-adjective + だ + し"],
    explanation: [
      "し links points that all support the same idea: この店は安いし、おいしい, this place is cheap, and the food's good too. It's stronger than a plain \"and\", closer to \"not only that, but\".",
      "The points often work as reasons for what follows: 雨だし、忙しいし、今日は出かけません, it's raining, and I'm busy, so I'm not going out today. Even a single し can hint that there are other reasons you're not mentioning.",
      "も goes well with し, because each point adds to the last: 頭もいいし、親切です, she's clever, and she's kind too.",
    ],
    notes: ["し doesn't tell the order of events. For \"did this and then that\", use the て-form."],
    match: { blank: [particle("し", "接続助詞")] },
    en: /\b(and|also|besides|neither|nor|either)\b/i,
    choices: ["のに", "なら", "まで"],
    prefer: [224297, 11623873, 2310074, 2180482, 11683148, 140661, 10899819, 2660425],
  },
  {
    slug: "te-mo",
    title: "〜ても",
    meaning: "even if, even though",
    formation: [
      "Verb て-form + も (降っても)",
      "い-adjective without い + くても (高くても)",
      "Noun / な-adjective + でも (雨でも)",
      "Negative: 〜なくても (行かなくても)",
    ],
    explanation: [
      "ても says that the result stays the same whatever happens in the first part: 雨が降っても行きます, I'll go even if it rains. You already know も as \"also\"; here it's \"also in that case\".",
      "It works for things that may or may not happen, where のに doesn't. 高くても買います is \"I'll buy it even if it's expensive\" (I don't know the price yet). 高いのに買いました is \"I bought it even though it was expensive\" (it really was).",
      "With a question word it means \"no matter\": 何を食べても, no matter what (I) eat.",
    ],
    notes: ["たとえ at the start of the sentence signals that an \"even if\" is coming: たとえ雨が降っても."],
    match: { before: [any(verb, pos("形容詞"), aux("ない"))], blank: [te, particle("も", "係助詞")] },
    require: (toks) => !toks.some((t, i) => te(t) && toks[i + 1]?.s === "も" && /^(いい|よい|良い|よろしい|構い|構わ|かまい|かまわ|み)/.test(toks[i + 2]?.s ?? "")),
    en: /\b(even (if|when|though|without)|no matter)\b/i,
    choices: (answer) => (answer[0].s === "で" ? ["でから", "では", "だら"] : ["てから", "ては", "たら"]),
    prefer: [10984937, 10906000, 219663, 11973432, 203522, 188016, 11045345, 78707],
  },
];
