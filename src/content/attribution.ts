/**
 * Every content source, for the attribution page (ADR 0001). Licences
 * require credit; changes to CC BY-SA data stay under CC BY-SA.
 */
export interface Attribution {
  name: string;
  author: string;
  url: string;
  licence: string;
  licenceUrl: string;
  usedFor: string;
}

export const contentAttributions: Attribution[] = [
  {
    name: "JMdict",
    author: "Electronic Dictionary Research and Development Group",
    url: "https://www.edrdg.org/jmdict/j_jmdict.html",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    usedFor: "Vocab words, readings and meanings",
  },
  {
    name: "KANJIDIC2",
    author: "Electronic Dictionary Research and Development Group",
    url: "https://www.edrdg.org/wiki/index.php/KANJIDIC_Project",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    usedFor: "Kanji meanings, readings, stroke counts and radicals",
  },
  {
    name: "KanjiVG",
    author: "Ulrich Apel and contributors",
    url: "https://kanjivg.tagaini.net",
    licence: "CC BY-SA 3.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/3.0/",
    usedFor: "Kanji stroke order diagrams",
  },
  {
    name: "KRADFILE",
    author: "Electronic Dictionary Research and Development Group",
    url: "https://www.edrdg.org/krad/kradinf.html",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    usedFor: "The parts each kanji is made of",
  },
  {
    name: "Tatoeba",
    author: "Tatoeba contributors (each sentence links to its page and names its contributors)",
    url: "https://tatoeba.org",
    licence: "CC BY 2.0 FR",
    licenceUrl: "https://creativecommons.org/licenses/by/2.0/fr/",
    usedFor: "Example Sentences and their English translations (text only)",
  },
  {
    name: "JLPT word and kanji lists",
    author: "Jonathan Waller (originally published at tanos.co.uk)",
    url: "https://web.archive.org/web/2024/http://www.tanos.co.uk/jlpt/",
    licence: "CC BY",
    licenceUrl: "https://creativecommons.org/licenses/by/4.0/",
    usedFor: "JLPT Levels (unofficial: the JLPT has published no lists since 2010)",
  },
  {
    name: "yomitan-jlpt-vocab",
    author: "Stephen Kraus",
    url: "https://github.com/stephenmk/yomitan-jlpt-vocab",
    licence: "CC BY-SA 4.0",
    licenceUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
    usedFor: "Waller's vocab lists matched to JMdict entries",
  },
  {
    name: "kanji-data",
    author: "David Gouveia",
    url: "https://github.com/davidluzgouveia/kanji-data",
    licence: "MIT",
    licenceUrl: "https://github.com/davidluzgouveia/kanji-data/blob/master/LICENSE",
    usedFor: "Waller's kanji lists (JLPT Level field only)",
  },
  {
    name: "kuromoji.js",
    author: "Takuya Asano and contributors",
    url: "https://github.com/takuyaa/kuromoji.js",
    licence: "Apache 2.0",
    licenceUrl: "https://github.com/takuyaa/kuromoji.js/blob/master/LICENSE-2.0.txt",
    usedFor: "Splitting Example Sentences into words, and their furigana, with its mecab-ipadic dictionary (© NAIST, see its NOTICE)",
  },
  {
    name: "ts-fsrs",
    author: "Open Spaced Repetition",
    url: "https://github.com/open-spaced-repetition/ts-fsrs",
    licence: "MIT",
    licenceUrl: "https://github.com/open-spaced-repetition/ts-fsrs/blob/main/LICENSE",
    usedFor: "FSRS scheduling",
  },
];
