import { all, any, base, not, particle, pos, word, type Pred } from "../../../scripts/content/grammarEngine";
import { dictionaryForm, stem, ta, textOf, type GrammarSource } from "../source";

const adjectivePlain: Pred = (t) => t.pos === "形容詞" && t.form === "基本形";
/** The plain form a clause ends in before a noun or conjunction. */
const plain: Pred = any(ta, dictionaryForm, adjectivePlain);
/** Also だ after 浮かん and the like, which the tokeniser can mistake for the copula. */
const past: Pred = any(ta, word("だ"));
const no = particle("の");
const negative: Pred = (t) => t.pos === "助動詞" && t.base === "ない" && t.s === "ない";
const dake = word("だけ");

export const points: GrammarSource[] = [
  {
    slug: "ijou-wa",
    title: "〜以上(は)",
    meaning: "now that; given that (so it's only right that …)",
    formation: ["Verb (plain form) + 以上(は)", "い-adjective + 以上(は)", "Noun or な-adjective + である + 以上(は)"],
    explanation: [
      "A以上(は)B takes A as a settled fact and says that B must follow from it. The speaker isn't just giving a reason, but arguing that A leaves no other proper choice: 約束した以上、守らなければならない, now that I've promised, I have to keep my word.",
      "B is therefore usually a duty, a firm intention, advice or a strong judgement: 〜なければならない, 〜べきだ, 〜つもりだ, 〜てはいけない. A plain report of what happened next doesn't fit.",
    ],
    notes: [
      "は is optional and adds emphasis.",
      "Don't confuse it with 以上 meaning \"more than\": 三時間以上 (three hours or more), 思った以上に (more than I thought).",
      "〜からには is very close in meaning. 以上 sounds a little more formal and reasoned.",
    ],
    accept: { 以上: ["からには"], 147780: [] },
    match: { before: [plain], blank: [word("以上")], after: [not(word("に", "の", "が", "を"))] },
    choices: ["おかげ", "ついで", "くせ"],
    prefer: [988068, 228867, 214688, 176551, 147780, 192134, 173967],
    // 218783: the English drops the "now that" altogether.
    skip: [170267, 2697593, 218783],
  },
  {
    slug: "kara-ni-wa",
    title: "〜からには",
    meaning: "now that; if you're going to … at all",
    formation: ["Verb (plain form) + からには", "Noun or な-adjective + である + からには"],
    explanation: [
      "AからにはB means \"now that A is so, B is the only way to go\". It carries determination or expectation: 日本に来たからには、富士山に登りたい, now that I've come to Japan, I want to climb Mt Fuji.",
      "After a dictionary form it often means \"if you're going to do it at all\": やるからには勝ちたい, if I'm going to do it, I want to win.",
      "The second half is a duty, resolve, advice or a confident judgement, not a neutral fact. That's the difference from plain から, which gives a reason for anything.",
    ],
    notes: ["〜以上(は) can usually replace it. からには puts more personal feeling into the sentence."],
    accept: { からには: ["以上[いじょう]は", "以上[いじょう]"] },
    match: { before: [plain], blank: [word("からには")] },
    choices: ["ほどには", "だけには", "くせには"],
    prefer: [193022, 191959, 224499, 235924, 169188, 175906, 456802, 177537],
    skip: [234235, 185034, 2834500, 149191],
  },
  {
    slug: "koto-dakara",
    title: "〜ことだから",
    meaning: "knowing (someone), … surely",
    formation: ["Person + の + ことだから"],
    explanation: [
      "This bases a guess on what everybody knows about a person: 田中さんのことだから、また遅れるでしょう, knowing Tanaka, he'll be late again. The character trait itself isn't stated, because the listener is expected to know it too.",
      "The second half is a prediction or a guess, so it tends to end in だろう, でしょう, はずだ, に違いない or something similar.",
    ],
    notes: [
      "The noun is normally a person, or a group or animal you know well.",
      "In よくあることだから (it happens often, so …) こと is simply \"thing\" and だから is \"because\". That isn't this pattern.",
    ],
    match: { before: [no], blank: [word("こと"), word("だ"), word("から")] },
    choices: ["せいだから", "ほうだから", "ためだから"],
    prefer: [9679009, 233557],
    skip: [11056140],
  },
  {
    slug: "bakari-ni",
    title: "〜ばかりに",
    meaning: "simply because (with a bad result)",
    formation: [
      "Verb (た-form) + ばかりに",
      "い-adjective + ばかりに",
      "な-adjective + な + ばかりに",
      "Noun or な-adjective + である + ばかりに",
    ],
    explanation: [
      "AばかりにB blames B, an unwelcome result, on A alone. The speaker feels regret or annoyance that such a thing was enough to cause it: うそをついたばかりに、友達を失った, simply because I told a lie, I lost a friend.",
      "The result has already happened or is a continuing state, so requests and intentions don't follow. With 〜たい the structure is a little different: 会いたいばかりに means \"out of sheer longing to see (someone)\", and what follows is something the person went to the trouble of doing.",
    ],
    notes: [
      "Compare 〜たばかり, \"have only just done\", which is about time.",
      "Compare 〜せいで, which also blames a cause but without the sense that this one thing was all it took.",
      "泣かんばかりに (as if about to cry) and と言わんばかりに (as if to say) are different patterns.",
    ],
    match: { before: [any(ta, adjectivePlain, word("な", "ある"))], blank: [word("ばかり"), word("に")] },
    choices: ["までに", "ほどに", "わりに"],
    prefer: [170562],
  },
  {
    slug: "dake-ni",
    title: "〜だけに",
    meaning: "precisely because; all the more because",
    formation: ["Verb or い-adjective (plain form) + だけに", "な-adjective + な + だけに", "Noun + だけに"],
    explanation: [
      "AだけにB says that A is exactly the sort of thing that would lead to B. 人気の店だけに、いつも混んでいる: being such a popular restaurant, it's always crowded.",
      "It can also mean that A makes the feeling in B stronger than it would otherwise be: 期待していただけに、残念だ, I'd been looking forward to it, so I'm all the more disappointed. なおさら or ひとしお (all the more) often appears in the second half.",
    ],
    notes: [
      "だけあって overlaps with it, but it's for praise. だけに works for good and bad results alike.",
      "Check that だけ isn't simply \"only\": 彼だけに話した is \"I told only him\".",
    ],
    match: { before: [any(plain, pos("名詞"))], blank: [dake, word("に")] },
    en: /\ball the more\b/i,
    choices: ["どころか", "くせに", "わりに"],
    prefer: [186652, 1641240, 125296],
    readings: { 1641240: { 家: "いえ", 後: "あと" } },
    // 1641240 is a good sentence, but its furigana reads 長年家 as ながねんか.
    skip: [605148],
  },
  {
    slug: "dake-atte",
    title: "〜だけあって",
    meaning: "as you'd expect from",
    formation: ["Verb or い-adjective (plain form) + だけあって", "な-adjective + な + だけあって", "Noun + だけあって"],
    explanation: [
      "AだけあってB praises something: B is impressive, and that's just what A would lead you to expect. プロだけあって、歌がうまい: she sings well, as you'd expect from a professional.",
      "The second half is something the speaker has seen or knows to be true, not a guess, a request or a plan. さすが or さすがに (true to its reputation) often comes earlier in the sentence.",
    ],
    notes: ["〜だけに can also be used here, but it's wider: it can introduce bad results too."],
    accept: { だけあって: ["だけに"] },
    match: { blank: [dake, word("あっ"), word("て")] },
    choices: ["どころか", "くせに", "わりに"],
    prefer: [141414, 216824, 110943],
  },
  {
    slug: "dake-no-koto-wa-aru",
    title: "〜だけのことはある",
    meaning: "it's no wonder; it's worth it; not for nothing",
    formation: ["Verb or い-adjective (plain form) + だけのことはある", "な-adjective + な + だけのことはある", "Noun + だけのことはある"],
    explanation: [
      "This says that a good result matches the effort, price or reputation behind it. 高いだけのことはある: it's expensive, but it's worth it. English often says \"not … for nothing\": 十年習っただけのことはある, she hasn't studied it for ten years for nothing.",
      "It's the sentence-ending partner of だけあって: 高いだけあっておいしい gives the reason first, while おいしい。高いだけのことはある gives the verdict last. さすが goes with both.",
    ],
    notes: ["できるだけのことはする is different: there だけ means \"as much as\", so it's \"I'll do all I can\"."],
    match: { before: [plain], blank: [dake, no, word("こと")], after: [word("は"), base("ある")] },
    choices: ["ばかりのこと", "までのこと", "ためのこと"],
    prefer: [11605339, 113655, 109009, 99017, 11605340],
    skip: [109011],
  },
  {
    slug: "amari-reason",
    title: "〜あまり",
    meaning: "so much … that; out of too much …",
    formation: ["Noun + の + あまり", "Verb (plain form) + あまり", "な-adjective + な + あまり"],
    explanation: [
      "AあまりB says that A went so far that B happened. A is usually a feeling or a state: 心配のあまり、眠れなかった, I was so worried that I couldn't sleep.",
      "Adjectives of feeling are often turned into nouns with 〜さ first: うれしい becomes うれしさのあまり. With verbs, the verb itself names what was overdone: 急ぐあまり, in too much of a hurry.",
      "B is something that happened as a result, often something out of the ordinary or out of control. It isn't a request or a plan.",
    ],
    notes: [
      "Adverbial あまり with a negative (あまり食べない, don't eat much) is another use of the same word.",
      "It's sometimes written 余り.",
    ],
    match: { before: [any(no, ta, dictionaryForm)], blank: [word("あまり", "余り")] },
    en: /\b(for joy|with joy|in pain|with grief|in horror|in shame|in agony|with delight|hurry|too astonished|to tears|hair)\b/i,
    choices: ["ついで", "とおり", "かわり"],
    prefer: [3568565, 207986, 182611, 180020, 90473, 102215, 176691, 85949],
    skip: [146428],
  },
  {
    slug: "ageku",
    title: "〜あげく",
    meaning: "after all that, in the end (usually a poor result)",
    formation: ["Verb (た-form) + あげく", "Noun + の + あげく", "あげくの果てに (to top it all off)"],
    explanation: [
      "AあげくB means that A went on for a long time or took a lot of trouble, and B is where it ended up. The outcome is usually a disappointment, or the speaker is fed up with the whole process: 一時間も迷ったあげく、何も買わなかった, after dithering for a whole hour, he bought nothing.",
      "Words like さんざん (to a great extent), いろいろ and 長い間 often appear in the first half to show how much went into it.",
      "あげくの果てに is a set phrase that introduces the final and worst step in a series of troubles.",
    ],
    notes: [
      "〜末に is the neutral neighbour: use it when the long process ends well, or in formal writing.",
      "You'll see both あげく and 挙げ句, sometimes with に after it.",
    ],
    match: { blank: [base("あげく", "挙げ句", "挙句")] },
    choices: ["ついで", "かわり", "たび"],
    prefer: [169358, 182167, 74332, 182168],
    // 217228 ends in a bargain, which あげく doesn't suit.
    skip: [217228],
  },
  {
    slug: "sue-ni",
    title: "〜末に",
    meaning: "after a long …; at the end of",
    formation: ["Verb (た-form) + 末(に)", "Noun + の + 末(に)"],
    explanation: [
      "A末にB says that B finally came about at the end of a long or difficult process A. 話し合いの末に、二人は別れた: after long discussions, the two of them split up.",
      "The noun or verb before it must be something that takes time and effort, such as 議論 (debate), 努力 (effort) or 考える (to think). Read it すえ. に can be dropped, especially in writing.",
    ],
    notes: [
      "The result can be good or bad. あげく leans towards a bad one.",
      "With a date, 末 just means the end of a period: 今月の末 (the end of this month), and 週末 is read しゅうまつ.",
    ],
    match: { before: [any(ta, no)], blank: [word("末")] },
    en: /\b(after|through|led to|following)\b/i,
    choices: ["ついで", "かわり", "たび"],
    prefer: [3046851, 125950, 192778, 151056, 125863, 166124, 215666, 125916],
    // 190559: furigana reads 一週間 as いちしゅうかん.
    skip: [190559, 169413, 81209, 75894],
  },
  {
    slug: "ue-de",
    title: "〜上で",
    meaning: "after (first) doing; in (the course of) doing",
    formation: [
      "Verb (た-form) + 上で: after doing",
      "Noun + の + 上で: after, on the basis of",
      "Verb (dictionary form) + 上で: in doing",
    ],
    explanation: [
      "The tense of the verb decides the meaning. After the た-form, AしたうえでB means \"do A first, and then B on that basis\": 家族と相談した上で決めます, I'll decide after talking it over with my family. A is a deliberate step that B depends on, which is what separates it from plain 〜てから.",
      "After the dictionary form it means \"in doing A\" or \"when it comes to A\", and the second half says what is needed, useful or a problem: 外国で暮らす上で大切なこと, things that matter when living abroad.",
    ],
    notes: [
      "上 is read うえ here, and the word is often written in kana.",
      "Don't mix it up with 〜上に, \"on top of that\".",
    ],
    match: { before: [any(ta, dictionaryForm)], blank: [word("上", "うえ"), word("で")] },
    choices: ["くせに", "かわりに", "たびに"],
    prefer: [233165, 138306, 183739, 11021505, 8210851, 145778, 636248, 75152],
    skip: [195901, 76716],
  },
  {
    slug: "ue-ni",
    title: "〜上に",
    meaning: "on top of; not only … but also",
    formation: [
      "Verb or い-adjective (plain form) + 上に",
      "な-adjective + な + 上に",
      "Noun or な-adjective + である + 上に",
      "Noun + の + 上に",
    ],
    explanation: [
      "A上にB adds a second fact to the first, and both point the same way: good plus good, or bad plus bad. この店は安い上においしい, this place is cheap, and the food is good too. 熱がある上に、せきも出る, I have a fever, and on top of that a cough.",
      "The second half often has も or まで. It states a fact, so commands, requests and invitations don't follow naturally.",
    ],
    notes: [
      "〜し simply lists points; 上に stresses that the second comes on top of an already strong first.",
      "With a physical object, の上に is just \"on\": 机の上に, on the desk.",
    ],
    match: { before: [plain], blank: [word("上", "うえ"), word("に")] },
    choices: ["かわりに", "たびに", "うちに"],
    prefer: [199841, 184023, 123606, 1069497, 11488285, 196677, 106038, 79248],
  },
  {
    slug: "shidai",
    title: "〜次第",
    meaning: "as soon as; depending on",
    formation: ["Verb stem + 次第: as soon as", "する-noun + 次第: as soon as", "Noun + 次第だ: it depends on", "Noun + 次第で: depending on"],
    explanation: [
      "After a verb stem (the form before ます), 次第 means \"as soon as\": 着き次第、電話します, I'll call as soon as I arrive. It's formal and common at work. The second half is something you'll do or ask for afterwards, so it doesn't report the past. For \"as soon as I got home, the phone rang\", use 〜とたん or 〜とすぐに.",
      "After a noun, 次第だ means that the noun decides the matter: 値段次第だ, it depends on the price. With a person it's \"up to\": あなた次第です, it's up to you.",
    ],
    notes: ["次第に as an adverb is a separate word meaning \"gradually\": 次第に寒くなった, it gradually got colder."],
    match: { before: [any(stem, pos("名詞"))], blank: [word("次第")], after: [not(word("に"))] },
    en: /\b(as soon as|depends?|up to)\b/i,
    choices: ["直後", "途端", "一方"],
    prefer: [166065, 10206885, 10830347, 173386, 3108088, 2238026, 215511, 116423],
    skip: [175882, 218013],
  },
  {
    slug: "ni-atatte",
    title: "〜にあたって",
    meaning: "on the occasion of; when (about to do something important)",
    formation: ["Verb (dictionary form) + にあたって", "Noun + にあたって"],
    explanation: [
      "にあたって marks an important moment at which something is done, usually with preparation or care: 留学するにあたって、保険に入った, I took out insurance ahead of studying abroad. It's formal, and typical of speeches, notices and instructions.",
      "The event is generally a beginning, a decision or a milestone, such as 開会 (opening), 卒業 (graduation) or 選ぶ (to choose). Everyday things sound odd with it: for \"when I eat\", 食べる時に is right.",
    ],
    notes: [
      "In stiff writing it becomes にあたり, and the kanji spelling is に当たって. にあたって(は) with は sets the occasion as the topic.",
      "に際して is close, but simply marks the event. にあたって suggests that you're taking it on, so it doesn't suit accidents and disasters.",
      "The verb あたる has other meanings: 火にあたって is \"warming oneself at the fire\".",
    ],
    accept: {
      にあたって: ["にあたり", "に際[さい]して", "に際[さい]し"],
      にあたり: ["にあたって", "に際[さい]して", "に際[さい]し"],
      に当たり: ["にあたって", "に際[さい]して", "に際[さい]し"],
      79339: ["に際[さい]して"],
      212565: ["にあたって"],
    },
    match: { before: [any(dictionaryForm, pos("名詞"))], blank: [word("にあたって", "に当たって", "にあたり", "に当たり")] },
    require: (toks) => !/に(あた|当た)り[^、]|(日|火|風|雨|霧|髪|弾|任)(に当たって|にあたって)|にあたって(い|る|み|く)/.test(textOf(toks)),
    choices: (answer) =>
      textOf(answer).endsWith("て") ? ["にわたって", "にとって", "に比べて"] : ["にわたり", "に反し", "に比べ"],
    prefer: [79339, 9414607, 175210, 145246, 185888, 212565],
    skip: [193673, 75551],
  },
  {
    slug: "ni-saishite",
    title: "〜に際して",
    meaning: "on the occasion of; at the time of",
    formation: ["Noun + に際して", "Verb (dictionary form) + に際して"],
    explanation: [
      "に際して is a formal \"when\" for a particular event that isn't part of daily life: 入学に際して必要な書類, the documents needed on entering the school. You'll meet it mostly in notices, contracts, letters and news.",
      "The noun is typically an action or event: 契約 (contract), 結婚 (marriage), 帰国 (returning to one's country). What follows is something done, given or required at that point.",
    ],
    notes: [
      "際 is read さい. に際し is the even stiffer written form.",
      "にあたって stresses getting ready for something you're about to take on. に際して only fixes the occasion, so it can also be used for emergencies.",
      "〜の際に is less stiff and is what you'll hear in announcements.",
    ],
    accept: { に際して: ["に際[さい]し", "にあたって", "にあたり"] },
    match: { blank: [word("に際して")] },
    choices: ["にわたって", "に比べて", "に反して"],
    prefer: [139666, 446084],
    // 123390 is the same sentence with an odd 注意される.
    skip: [123390],
  },
  {
    slug: "ni-sakidatte",
    title: "〜に先立って",
    meaning: "prior to; ahead of",
    formation: ["Noun + に先立って", "Verb (dictionary form) + に先立って", "Noun + に先立ち (written)"],
    explanation: [
      "Aに先立ってB says that B is done before A, as preparation for it or as part of the same programme: 会議に先立って、資料を配った, handouts were given out prior to the meeting. A is a fairly big or official event.",
      "It's much more formal than 〜の前に, which just puts two things in order. You wouldn't use 先立って for washing your hands before a meal.",
    ],
    notes: [
      "に先立ち, without て, is the version preferred in writing. It means the same.",
      "The verb 先立つ literally means \"to go ahead\". 〜に先立たれる is a gentle way to say that someone close died before you.",
    ],
    accept: { に先立って: ["に先立[さきだ]ち"], に先立ち: ["に先立[さきだ]って"], にさきだち: ["に先立[さきだ]って"] },
    match: [
      { blank: [particle("に"), word("先立っ", "先だっ", "さきだっ"), word("て")] },
      { blank: [particle("に"), word("先立ち", "先だち", "さきだち")] },
    ],
    choices: (answer) =>
      textOf(answer).endsWith("て") ? ["に基づいて", "に沿って", "にわたって"] : ["に基づき", "に沿い", "にわたり"],
    prefer: [185444, 76077, 223132, 77183],
    skip: [185034],
  },
  {
    slug: "ka-nai-ka-no-uchi",
    title: "〜か〜ないかのうちに",
    meaning: "hardly had … when; barely … before",
    formation: ["Verb (dictionary form) + か + same verb (ない-form) + かのうちに", "Verb (dictionary form) + か + same verb (ない-form) + うちに"],
    explanation: [
      "You say the verb twice, once positive and once negative: 座るか座らないかのうちに, literally \"while it's unclear whether I've sat down or not\". The second event comes so quickly that the first is barely finished: 座るか座らないかのうちに電話が鳴った, I'd hardly sat down when the phone rang.",
      "The first verb is in the dictionary form even though the whole sentence is about the past. The second half is something that happened, not a request or an intention.",
    ],
    notes: [
      "The version without かの, 座るか座らないうちに, means the same.",
      "A single 〜ないうちに is different: 暗くならないうちに is \"before it gets dark\".",
    ],
    // Only the full かのうちに: after 歩くか歩か, a Learner can't tell ないうちに from ないかのうちに.
    match: { blank: [negative, particle("か"), no, word("うち"), word("に")] },
    require: (toks) => {
      const nai = toks.findIndex(negative);
      return toks.slice(Math.max(0, nai - 4), nai).some((t, i, all) => t.s === "か" && i > 0 && all[i - 1].form === "基本形");
    },
    choices: ["ないかのように", "ないばかりに", "ないかぎりは"],
    prefer: [186984, 167746, 101713, 4515946, 98686, 212331],
  },
  {
    slug: "ka-to-omou-to",
    title: "〜かと思うと / 〜かと思ったら",
    meaning: "no sooner … than; just when …",
    formation: ["Verb (た-form) + (か)と思うと", "Verb (た-form) + (か)と思ったら", "Verb (た-form) + (か)と思えば"],
    explanation: [
      "Literally \"when you think that A has happened\", this describes a second event following so fast that it takes you by surprise: 空が暗くなったかと思うと、雨が降り出した, no sooner had the sky gone dark than it started to rain.",
      "The two events are often opposites, as with something that keeps switching back and forth: 泣いたかと思うと笑う, one moment she's crying, the next she's laughing.",
      "The speaker is watching, so it isn't used for your own deliberate actions, and commands or plans can't follow.",
    ],
    notes: [
      "思うと, 思ったら and 思えば are interchangeable here. か can be left out.",
      "Without the た-form before it, と思うと is usually just \"when I think that …\": 明日帰ると思うと寂しい, it makes me sad to think I'm going home tomorrow.",
    ],
    accept: {
      かと思うと: ["かと思[おも]ったら", "と思[おも]うと", "と思[おも]ったら"],
      かと思ったら: ["かと思[おも]うと", "と思[おも]うと", "と思[おも]ったら"],
      と思ったら: ["と思[おも]うと", "かと思[おも]うと", "かと思[おも]ったら"],
      と思うと: ["と思[おも]ったら", "かと思[おも]うと", "かと思[おも]ったら"],
    },
    match: [
      { before: [past], blank: [particle("か"), particle("と"), word("思う"), particle("と")] },
      { before: [past], blank: [particle("か"), particle("と"), word("思っ"), word("たら")] },
      { before: [past], blank: [particle("と"), word("思う"), particle("と")] },
      { before: [past], blank: [particle("と"), word("思っ"), word("たら")] },
    ],
    en: /\b(no sooner|as soon as|all of a sudden|hardly|now it)\b/i,
    choices: (answer) =>
      answer[0].s === "か" ? ["かというと", "かのように", "からといって"] : ["といっても", "としても", "というより"],
    prefer: [190011, 1152383, 235848, 10056980, 84889, 179491, 143026],
    // 11014027: the English makes it the speaker's own action. 212621: "I wondered how it would be".
    skip: [11014027, 212621],
  },
  {
    slug: "tsutsu-aru",
    title: "〜つつある",
    meaning: "be in the process of; be gradually …ing",
    formation: ["Verb stem + つつある"],
    explanation: [
      "つつある says that a change is under way and still moving towards its end point: 町の人口は減りつつある, the town's population is falling. It belongs to writing, news and formal speech.",
      "It goes with verbs of change, such as 変わる, 増える, 失う and なる. The result of 〜ている with such verbs can be a finished state, so 変わっている may mean \"has changed\" or \"is different\", while 変わりつつある can only mean \"is changing\".",
    ],
    notes: ["It isn't used for everyday activities: \"I'm eating now\" is 今食べている, not 食べつつある."],
    match: { before: [stem], blank: [word("つつ"), all(base("ある"), word("ある"))] },
    choices: ["たがる", "おわる", "かねる"],
    prefer: [8660719, 124388, 138155, 2673248, 10172751, 124271, 174615, 8504244],
  },
  {
    slug: "tsutsu-mo",
    title: "〜つつ(も)",
    meaning: "while (doing); although",
    formation: ["Verb stem + つつ: while", "Verb stem + つつ(も): although"],
    explanation: [
      "つつ is a literary version of 〜ながら. In its first use, one person does two things at once: 将来のことを考えつつ歩いた, I walked along thinking about the future.",
      "In its second use the two halves clash, and it means \"although\". つつも with も always has this sense: 悪いと知りつつも、言わなかった, although I knew it was wrong, I didn't say anything. The verb is typically one of thinking, knowing or saying: 思う, 知る, 言う.",
    ],
    notes: [
      "The two halves usually share the same subject.",
      "In conversation, use 〜ながら for \"while\" and 〜のに or 〜けど for \"although\".",
      "With ある it's another pattern: 〜つつある, a change in progress.",
    ],
    accept: { つつ: ["ながら"], 85115: ["つつも", "ながら", "ながらも"] },
    match: { before: [stem], blank: [word("つつ")], after: [not(base("ある"))] },
    choices: ["がち", "たて", "がたい"],
    prefer: [3402192, 146437, 76250, 85115, 185773],
    skip: [76645, 236268, 144511],
  },
  {
    slug: "ippou-da",
    title: "〜一方だ",
    meaning: "keep …ing; do nothing but get more and more …",
    formation: ["Verb (dictionary form) + 一方だ"],
    explanation: [
      "一方 means \"one direction\", so 〜一方だ says that a change keeps going one way and shows no sign of turning back: 仕事は増える一方だ, the work just keeps piling up. Most often the trend is an unwelcome one.",
      "The verb must describe a change: 増える, 減る, 上がる, 悪くなる. It always stays in the dictionary form, and any tense or politeness goes on だ.",
    ],
    notes: [
      "〜ばかりだ can be used in the same way.",
      "〜一方(で) in the middle of a sentence is different: it means \"while, on the other hand\".",
    ],
    accept: { 一方: ["ばかり"] },
    match: { before: [dictionaryForm], blank: [word("一方")], after: [any(base("だ", "です"))] },
    require: (toks) => !/一方で[^すあ]/.test(textOf(toks)),
    choices: ["つもり", "おかげ", "とおり"],
    prefer: [11365397, 10194656, 9458427, 11029781, 10637845, 774837, 13082233, 76047],
    skip: [11643328],
  },
];
