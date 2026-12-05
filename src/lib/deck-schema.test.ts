import { test } from "node:test";
import assert from "node:assert/strict";
import { CardsSchema } from "./deck-schema";
import { builtinDeck } from "./builtin-decks";

test("advertising remains disabled even for prior ad consent", async () => {
  const { hasAdConsent } = await import("../components/CookieConsent");
  assert.equal(hasAdConsent(), false);
});
test("SAT remains a built-in vocabulary collection", () => { const deck = builtinDeck("sat"); assert.ok(deck); assert.ok(deck.cards.length >= 1000); assert.ok(deck.cards.some(card => card.term.toLowerCase() === "meritorious")); });
test("ACT remains a built-in vocabulary collection", () => { const deck = builtinDeck("act"); assert.ok(deck); assert.ok(deck.cards.length >= 200); });
test("class terms can be multiword concepts with definitions and examples", () => {
  assert.equal(CardsSchema.parse([{ id: "1", term: "opportunity cost", definition: "The value of the next-best alternative forgone when making a choice.", simpleDefinition: "What you give up by choosing something else.", example: "Choosing study time over a shift means giving up wages.", memoryTip: "Every yes means a no to another option.", partOfSpeech: "term", synonyms: [] }])[0]?.term, "opportunity cost");
});
test("cards without meanings or examples cannot be saved", () => {
  assert.equal(CardsSchema.safeParse([{ id: "1", term: "osmosis", definition: "", example: "" }]).success, false);
});