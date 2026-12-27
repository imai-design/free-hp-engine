import assert from "node:assert/strict";
import test from "node:test";
import { parseArea, parseGenre } from "../src/domain/render/parts.ts";

test("市名の途中にある町・村・市で地域を切らず、ジャンルに残さない", () => {
  for (const [pref, city, street] of [
    ["福島県", "田村市", "船引町"],
    ["長崎県", "大村市", "本町"],
    ["東京都", "武蔵村山市", "本町1"],
    ["東京都", "東村山市", "本町２丁目"],
    ["新潟県", "十日町市", "千歳町3"],
    ["長野県", "大町市", "大町"],
    ["石川県", "野々市市", "本町"],
    ["三重県", "四日市市", "諏訪町"],
    ["広島県", "廿日市市", "下平良"],
  ]) {
    const full = pref + city;
    const area = parseArea(full + street);
    assert.deepEqual(area, { pref, city, full }, full);
    assert.equal(parseGenre(full + "のカフェ", area), "カフェ", full);
  }
});

test("後続の区・町・市場を市町村名に含めず、郡は省く", () => {
  for (const [address, full] of [
    ["東京都武蔵野市吉祥寺南町1", "東京都武蔵野市"],
    ["神奈川県横浜市中区山下町123", "神奈川県横浜市"],
    ["北海道虻田郡倶知安町字山田204", "北海道倶知安町"],
    ["東京都町田市原町田", "東京都町田市"],
    ["大阪府茨木市市場町", "大阪府茨木市"],
    ["〒948-0000 新潟県 十日町市", "新潟県十日町市"],
  ]) {
    const area = parseArea(address);
    assert.equal(area?.full, full, address);
    assert.equal(parseGenre(full + "のカフェ", area), "カフェ", address);
  }
  assert.equal(parseArea("東京都"), null);
  assert.equal(parseArea("東京都1丁目"), null);
});
