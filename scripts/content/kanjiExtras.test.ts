import { describe, expect, it } from "vitest";
import { parseKanjiVg, parseKradfile } from "./kanjiExtras";

describe("parseKradfile", () => {
  it("reads components and skips comments", () => {
    expect(parseKradfile("# header\n亜 : ｜ 一 口\n唖 : ｜ 一 口 亜\n")).toEqual(
      new Map([
        ["亜", ["｜", "一", "口"]],
        ["唖", ["｜", "一", "口", "亜"]],
      ]),
    );
  });
});

describe("parseKanjiVg", () => {
  it("reads strokes in order with their number positions", () => {
    const svg = `<g id="kvg:065e5">
	<path id="kvg:065e5-s2" kvg:type="㇕a" d="M33,26c1,1"/>
	<path id="kvg:065e5-s1" kvg:type="㇑" d="M31.5,24.5c1,1"/>
</g>
<g id="kvg:StrokeNumbers_065e5" style="font-size:8;fill:#808080">
	<text transform="matrix(1 0 0 1 34.50 22.50)">2</text>
	<text transform="matrix(1 0 0 1 25.25 32.63)">1</text>
</g>`;
    expect(parseKanjiVg(svg)).toEqual({
      paths: ["M31.5,24.5c1,1", "M33,26c1,1"],
      numbers: [
        [25.25, 32.63],
        [34.5, 22.5],
      ],
    });
  });
});
