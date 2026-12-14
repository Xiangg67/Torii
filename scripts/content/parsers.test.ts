import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";
import { frequencyScore, parseJmdict } from "./jmdict";
import { parseKanjidic } from "./kanjidic";

const jmdict = `<JMdict>
<entry>
<ent_seq>1198180</ent_seq>
<k_ele><keb>会う</keb><ke_pri>ichi1</ke_pri><ke_pri>nf26</ke_pri></k_ele>
<k_ele><keb>遇う</keb><ke_inf>&rK;</ke_inf></k_ele>
<r_ele><reb>あう</reb><re_pri>ichi1</re_pri></r_ele>
<sense><pos>&v5u;</pos><pos>&vi;</pos><gloss>to meet</gloss><gloss>to encounter</gloss></sense>
<sense><misc>&uk;</misc><gloss g_type="expl">to be &quot;fitting&quot;</gloss></sense>
</entry>
<entry>
<ent_seq>1000000</ent_seq>
<r_ele><reb>ヽ</reb></r_ele>
<sense><pos>&unc;</pos><gloss>repetition mark</gloss></sense>
</entry>
</JMdict>`;

describe("parseJmdict", () => {
  const entries = parseJmdict(jmdict, new Set([1198180]));

  it("keeps only wanted entries", () => {
    expect([...entries.keys()]).toEqual([1198180]);
  });

  it("reads forms, entity codes and escaped text", () => {
    const e = entries.get(1198180)!;
    expect(e.kanji).toEqual([
      { text: "会う", pri: ["ichi1", "nf26"], inf: [] },
      { text: "遇う", pri: [], inf: ["rK"] },
    ]);
    expect(e.readings[0].text).toBe("あう");
    expect(e.senses[0]).toEqual({ pos: ["v5u", "vi"], misc: [], glosses: { en: ["to meet", "to encounter"] } });
    // A sense with no <pos> inherits the previous one's.
    expect(e.senses[1]).toEqual({ pos: ["v5u", "vi"], misc: ["uk"], glosses: { en: ['to be "fitting"'] } });
  });

  it("scores frequency", () => {
    expect(frequencyScore(["ichi1", "nf26"])).toBe(26);
    expect(frequencyScore(["ichi1"])).toBe(30);
    expect(frequencyScore([])).toBe(60);
  });
});

describe("parseKanjidic", () => {
  const xml = `<character><literal>勝</literal>
<radical><rad_value rad_type="classical">19</rad_value><rad_value rad_type="nelson_c">130</rad_value></radical>
<misc><grade>3</grade><stroke_count>12</stroke_count><freq>185</freq></misc>
<reading_meaning><rmgroup><reading r_type="pinyin">sheng4</reading><reading r_type="ja_on">ショウ</reading>
<reading r_type="ja_kun">か.つ</reading><meaning>victory</meaning><meaning m_lang="fr">victoire</meaning><meaning>win</meaning>
</rmgroup></reading_meaning></character>`;

  it("reads readings, English meanings and radical", () => {
    expect(parseKanjidic(xml, new Set(["勝"])).get("勝")).toEqual({
      literal: "勝",
      strokes: 12,
      freq: 185,
      radical: 19,
      on: ["ショウ"],
      kun: ["か.つ"],
      meanings: ["victory", "win"],
    });
  });
});

describe("parseCsv", () => {
  it("handles quoted fields", () => {
    expect(parseCsv('id,def\n1,"to meet, to see"\n2,"say ""hi"""\n')).toEqual([
      { id: "1", def: "to meet, to see" },
      { id: "2", def: 'say "hi"' },
    ]);
  });
});
