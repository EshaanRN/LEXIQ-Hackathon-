import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, RotateCcw, Check, RefreshCw, Pencil, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Nox } from "@/components/Nox";
import { decksQuery } from "@/lib/deck-query";
import { builtinDeck } from "@/lib/builtin-decks";
import { rateDeckCard } from "@/lib/decks.functions";
import { markKnown, markUnknown, useGame } from "@/lib/game-store";
import { VOCAB } from "@/data/vocab";
import { speak } from "@/lib/speak";

export const Route = createFileRoute("/_authenticated/lists/$deckId")({ ssr: false,
  loader: async ({ params, context }) => {
    const decks = await context.queryClient.ensureQueryData(decksQuery);
    if (!builtinDeck(params.deckId) && !decks.some(deck => deck.id === params.deckId)) throw notFound();
  }, head: () => ({ meta: [
    { title: "Study flashcards · LEXIQ" }, { name: "description", content: "Remember vocabulary and class terms with definitions, real examples, and memory tips." }, { property: "og:title", content: "Study flashcards · LEXIQ" }, { property: "og:description", content: "Practice one term at a time with your LEXIQ study lists." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: StudyList });

function StudyList() {
  const { deckId } = Route.useParams(); const { data: decks } = useSuspenseQuery(decksQuery);
  const client = useQueryClient(); const rate = useServerFn(rateDeckCard); const game = useGame();
  const builtin = useMemo(() => builtinDeck(deckId), [deckId]);
  const deck = builtin ?? decks.find(value => value.id === deckId);
  const [order, setOrder] = useState<string[]>([]); const [index, setIndex] = useState(0); const [flipped, setFlipped] = useState(false); const [known, setKnown] = useState(0); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  useEffect(() => { setOrder(deck?.cards.map(card => card.id) ?? []); setIndex(0); setFlipped(false); setKnown(0); }, [deckId, deck?.cards.length]);
  const card = deck?.cards.find(value => value.id === order[index]);
  const finished = !!order.length && index >= order.length;
  async function answer(rating: "learning" | "known") {
    if (!deck || !card || busy || !flipped) return;
    setBusy(true); setError("");
    try {
      if (builtin) { const word = VOCAB.find(word => word.id === card.id); if (word) { if (rating === "known") markKnown(word); else markUnknown(word); } }
      else { await rate({ data: { id: deckId, cardId: card.id, rating } }); client.setQueryData(decksQuery.queryKey, previous => previous?.map(value => value.id === deckId ? { ...value, progress: { ...value.progress, [card.id]: rating } } : value)); }
      if (rating === "known") setKnown(count => count + 1); setIndex(value => value + 1); setFlipped(false);
    } catch (e) { setError(e instanceof Error ? e.message : "Progress could not be saved."); }
    finally { setBusy(false); }
  }
  function restart(reviewOnly = false) {
    if (!deck) return;
    const cards = reviewOnly ? deck.cards.filter(card => builtin ? !["mastered", "familiar"].includes(game.words[card.id]?.mastery ?? "unknown") : deck.progress[card.id] !== "known") : deck.cards;
    setOrder(cards.map(card => card.id)); setIndex(0); setKnown(0); setFlipped(false);
  }
  if (!deck) return null;
  return <main className="mx-auto flex min-h-dvh max-w-2xl flex-col px-5 pb-28 pt-6"><header className="flex items-center gap-3"><Button asChild variant="ghost" size="icon"><Link to="/lists" aria-label="Back to lists"><ArrowLeft /></Link></Button><h1 className="min-w-0 flex-1 break-words font-display text-xl font-bold">{deck.title}</h1>{!builtin && <Button asChild variant="ghost" size="icon"><Link to="/lists/edit/$deckId" params={{ deckId }} aria-label="Edit list" title="Edit list"><Pencil /></Link></Button>}</header>
    {finished ? <section className="flex flex-1 flex-col items-center justify-center gap-5 py-10 text-center"><Nox size={120} mood="happy" playful /><h2 className="font-display text-3xl font-bold">Nice work!</h2><p className="text-muted-foreground">{known} of {order.length} remembered this round.</p><div className="flex flex-wrap justify-center gap-3"><Button onClick={() => restart()}><RotateCcw />Study again</Button><Button variant="secondary" onClick={() => restart(true)}><RefreshCw />Review learning cards</Button></div><Button asChild variant="link"><Link to="/lists">Back to my lists</Link></Button></section> : !card ? <section className="py-12 text-center"><h2 className="font-display text-2xl font-bold">All caught up.</h2><Button onClick={() => restart()} className="mt-5">Study all cards</Button></section> : <>
      <div className="mb-4 mt-6 flex items-center justify-between text-xs text-muted-foreground"><span>Card {index + 1} / {order.length}</span><Button variant="ghost" size="icon" aria-label="Pronounce term" title="Pronounce term" onClick={() => speak(card.term)}><Volume2 /></Button></div>
      <section className="flex min-h-[360px] flex-col justify-center rounded-lg border border-border bg-card px-6 py-8 sm:min-h-[420px] sm:px-10" aria-live="polite"><p className="text-xs font-semibold uppercase text-primary">{card.partOfSpeech}</p><h2 className="mt-3 break-words font-display text-3xl font-bold sm:text-4xl">{card.term}</h2>{flipped && <div className="mt-5 space-y-5"><div><p className="font-semibold">{card.simpleDefinition}</p><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{card.definition}</p></div><div><h3 className="text-xs font-semibold text-success">IN REAL LIFE</h3><p className="mt-1 text-sm leading-relaxed">{card.example}</p></div><div><h3 className="text-xs font-semibold text-gold">MEMORY TIP</h3><p className="mt-1 text-sm leading-relaxed">{card.memoryTip}</p></div>{!!card.synonyms.length && <p className="text-xs text-muted-foreground">Synonyms: {card.synonyms.join(", ")}</p>}</div>}</section>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      {!flipped ? <Button onClick={() => setFlipped(true)} className="mt-5 h-12 w-full">Reveal meaning</Button> : <div className="mt-5 grid grid-cols-2 gap-3"><Button variant="secondary" disabled={busy} onClick={() => answer("learning")} className="h-12"><RotateCcw />Still learning</Button><Button disabled={busy} onClick={() => answer("known")} className="h-12"><Check />{busy ? "Saving…" : "Got it"}</Button></div>}
    </>}
  </main>;
}