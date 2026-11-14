import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { getState, nextWord, refreshFeed, setTrendingMode } from "./game-store";
import { SAT_ADDITIONS } from "../data/sat-additions";
import { VOCAB } from "../data/vocab";
import { TRENDING_SAT_WORDS } from "../data/trending-sat";

describe("feed refresh", () => {
  test("refresh replaces all three queued words without changing saved progress", () => {
    setTrendingMode(false);
    const old = [nextWord().id];
    old.push(nextWord(old).id);
    old.push(nextWord(old).id);
    const before = JSON.stringify(getState());
    const refreshed = refreshFeed(old);
    assert.equal(refreshed.length, 3);
    assert.equal(new Set(refreshed.map(w => w.id)).size, 3);
    assert.equal(refreshed.some(w => old.includes(w.id)), false);
    assert.equal(JSON.stringify(getState()), before);
  });
  test("refresh keeps SAT focus active and excludes the old cards", () => {
    setTrendingMode(true);
    const old = refreshFeed().map(w => w.id);
    const refreshed = refreshFeed(old);
    assert.equal(refreshed.every(w => TRENDING_SAT_WORDS.includes(w.word.toLowerCase())), true);
    assert.equal(refreshed.some(w => old.includes(w.id)), false);
    setTrendingMode(false);
  });
  test("all fourteen new SAT entries are available to the main vocabulary pool", () => {
    assert.equal(SAT_ADDITIONS.length, 14);
    for (const word of SAT_ADDITIONS) {
      assert.equal(VOCAB.filter(w => w.id === word.id).length, 1);
      assert.equal(word.exam, "sat");
      assert.ok((word.synonyms?.length ?? 0) >= 3);
      assert.ok(word.definition.length > 130);
    }
  });
});