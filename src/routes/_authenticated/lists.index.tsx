import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Plus, ArrowUpRight, Layers, GraduationCap, Trash2, Search, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Nox } from "@/components/Nox";
import { decksQuery } from "@/lib/deck-query";
import { builtinDeck } from "@/lib/builtin-decks";
import { deleteDeck } from "@/lib/decks.functions";
import type { StudyDeck } from "@/lib/deck-schema";

export const Route = createFileRoute("/_authenticated/lists/")({
  ssr: false,
  loader: ({ context }) => context.queryClient.ensureQueryData(decksQuery),
  head: () => ({ meta: [
    { title: "Your flashcard lists · LEXIQ" }, { name: "description", content: "Study your class terms and built-in SAT and ACT vocabulary with LEXIQ flashcards." },
    { property: "og:title", content: "Your flashcard lists · LEXIQ" }, { property: "og:description", content: "Your vocabulary, organized into study lists." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: ListsPage,
});

function ListsPage() {
  const { data: decks } = useSuspenseQuery(decksQuery);
  const client = useQueryClient();
  const remove = useServerFn(deleteDeck);
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [error, setError] = useState("");
  async function handleDelete(deck: StudyDeck) {
    if (!window.confirm(`Delete “${deck.title}” and its study progress?`)) return;
    setDeleting(deck.id); setError("");
    try { await remove({ data: deck.id }); await client.invalidateQueries({ queryKey: decksQuery.queryKey }); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not delete the list."); }
    finally { setDeleting(null); }
  }
  const builtins = [builtinDeck("sat"), builtinDeck("act")].filter((deck): deck is StudyDeck => !!deck);
  const filtered = decks.filter(deck => deck.title.toLowerCase().includes(search.toLowerCase()));
  return <main className="mx-auto min-h-dvh max-w-5xl px-5 pb-28 pt-7 sm:px-8">
    <header className="flex items-center justify-between gap-4"><Link to="/lists" className="font-display text-xl font-bold">LEXIQ<span className="text-primary">.</span></Link><Button asChild><Link to="/lists/new"><Plus />New list</Link></Button></header>
    <section className="flex items-center justify-between gap-4 border-b border-border py-8 sm:py-12">
      <div><p className="text-sm font-semibold text-primary">A little practice. A lot remembered.</p><h1 className="mt-2 font-display text-3xl font-bold sm:text-4xl">Your words.<br />Your world.</h1><p className="mt-3 text-sm text-muted-foreground">Class notes, new terms, and your next word win.</p></div>
      <div className="shrink-0"><Nox size={100} mood="happy" playful /></div>
    </section>
    <section className="py-7"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-xl font-bold">My class lists <span className="text-sm text-muted-foreground">{decks.length}</span></h2><label className="flex items-center gap-2 rounded-md border border-border bg-surface-2 px-3 py-2"><Search className="h-4 w-4 text-muted-foreground" /><input aria-label="Search lists" value={search} onChange={e => setSearch(e.target.value)} placeholder="Find a list" className="w-36 bg-transparent text-sm outline-none" /></label></div>
      {error && <p role="alert" className="mt-3 text-sm text-danger">{error}</p>}
      {!decks.length ? <div className="flex flex-col items-start gap-3 py-8"><Upload className="h-7 w-7 text-primary" /><h3 className="font-display text-lg font-bold">Start with your class notes.</h3><p className="max-w-md text-sm text-muted-foreground">Import a document or add your own terms. Your first list belongs here.</p><Button asChild><Link to="/lists/new">Create my first list<ArrowUpRight /></Link></Button></div> : <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(deck => <article key={deck.id} className="relative rounded-lg border border-border bg-card p-5"><Layers className="h-6 w-6 text-primary" /><h3 className="mt-4 break-words font-display text-lg font-bold">{deck.title}</h3><p className="mt-1 text-xs text-muted-foreground">{deck.cards.length} cards · {Object.values(deck.progress).filter(v => v === "known").length} remembered</p><Button asChild className="mt-5"><Link to="/lists/$deckId" params={{ deckId: deck.id }}>Study<ArrowUpRight /></Link></Button><Button aria-label={`Delete ${deck.title}`} title="Delete list" variant="ghost" size="icon" disabled={deleting === deck.id} onClick={() => handleDelete(deck)} className="absolute right-3 top-3 text-muted-foreground"><Trash2 /></Button></article>)}</div>}
      {!!decks.length && !filtered.length && <p className="py-8 text-sm text-muted-foreground">No lists match that search.</p>}
    </section>
    <section className="border-t border-border py-7"><div className="flex items-center gap-2"><GraduationCap className="h-5 w-5 text-gold" /><h2 className="font-display text-xl font-bold">Built in, ready to go</h2></div><div className="mt-5 grid gap-4 sm:grid-cols-2">{builtins.map(deck => <article key={deck.id} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-5"><div><p className="text-xs font-semibold text-gold">SAT & ACT</p><h3 className="mt-2 font-display text-lg font-bold">{deck.title}</h3><p className="mt-1 text-xs text-muted-foreground">{deck.cards.length} vocabulary cards</p></div><Button asChild variant="secondary"><Link to="/lists/$deckId" params={{ deckId: deck.id }}>Study<ArrowUpRight /></Link></Button></article>)}</div><Button asChild variant="link" className="mt-3 px-0"><Link to="/app">Open the personalized word feed<ArrowUpRight /></Link></Button></section>
  </main>;
}