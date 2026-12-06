import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Upload, Sparkles, Loader2, Plus, Trash2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateDeckCards, saveDeck } from "@/lib/decks.functions";
import { CardsSchema, ImportSchema, type StudyCard, type StudyDeck } from "@/lib/deck-schema";
import { decksQuery } from "@/lib/deck-query";

export const Route = createFileRoute("/_authenticated/lists/new")({ ssr: false, head: () => ({ meta: [
  { title: "Create a flashcard list · LEXIQ" }, { name: "description", content: "Turn your class documents and vocabulary terms into editable flashcards with definitions and examples." }, { property: "og:title", content: "Create a flashcard list · LEXIQ" }, { property: "og:description", content: "Import class notes or create your own vocabulary cards." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
] }), component: () => <ListEditor /> });

export function ListEditor({ initialDeck }: { initialDeck?: StudyDeck }) {
  const generate = useServerFn(generateDeckCards); const save = useServerFn(saveDeck);
  const client = useQueryClient(); const navigate = useNavigate();
  const [title, setTitle] = useState(initialDeck?.title ?? ""); const [text, setText] = useState(""); const [sourceName, setSourceName] = useState(initialDeck?.sourceName ?? "");
  const [cards, setCards] = useState<StudyCard[]>(initialDeck?.cards ?? []); const [busy, setBusy] = useState(""); const [error, setError] = useState("");
  async function readFile(file?: File) {
    if (!file) return;
    setBusy("Reading your document…"); setError("");
    try { const { extractDocumentText } = await import("@/lib/document-text"); setText(await extractDocumentText(file)); setSourceName(file.name); if (!title) setTitle(file.name.replace(/\.[^.]+$/, "").slice(0, 100)); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not read this document."); }
    finally { setBusy(""); }
  }
  async function makeCards() {
    const parsed = ImportSchema.safeParse({ title, text });
    if (!parsed.success) { setError("Add a list name and some terms or class notes (up to 60,000 characters)."); return; }
    setBusy("Knox is creating definitions, examples, and memory tips…"); setError("");
    try { setCards(await generate({ data: parsed.data })); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not generate cards."); }
    finally { setBusy(""); }
  }
  function edit(index: number, field: keyof StudyCard, value: string) { setCards(previous => previous.map((card, i) => i === index ? { ...card, [field]: field === "synonyms" ? value.split(",").map(v => v.trim()).filter(Boolean) : value } : card)); }
  async function saveList() {
    const parsed = CardsSchema.safeParse(cards);
    if (!parsed.success || !title.trim()) { setError("Give each card a term, definition, simple meaning, example, and memory tip, then add a list name."); return; }
    setBusy("Saving your list…"); setError("");
    try { const id = await save({ data: { ...(initialDeck ? { id: initialDeck.id } : {}), title: title.trim(), sourceName, cards: parsed.data } }); await client.invalidateQueries({ queryKey: decksQuery.queryKey }); await navigate({ to: "/lists/$deckId", params: { deckId: id } }); }
    catch (e) { setError(e instanceof Error ? e.message : "Could not save the list."); }
    finally { setBusy(""); }
  }
  function addBlank() { setCards(previous => [...previous, { id: crypto.randomUUID(), term: "", definition: "", simpleDefinition: "", example: "", memoryTip: "", synonyms: [], partOfSpeech: "term" }]); }
  const inputClass = "w-full rounded-md border border-border bg-surface-2 px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-primary";
  return <main className="mx-auto min-h-dvh max-w-3xl px-5 pb-28 pt-7"><header className="flex items-center gap-3"><Button asChild variant="ghost" size="icon"><Link to="/lists" aria-label="Back to lists"><ArrowLeft /></Link></Button><h1 className="font-display text-2xl font-bold">{initialDeck ? "Edit list" : "Create a list"}</h1></header>
    <div className="mt-7 space-y-5"><label className="block text-sm font-semibold">List name<input value={title} onChange={e => setTitle(e.target.value)} maxLength={100} placeholder="Biology · Chapter 4" className={`${inputClass} mt-2`} /></label>
      <label className={`flex cursor-pointer flex-col items-center gap-2 rounded-lg border-2 border-dashed border-border bg-surface py-6 text-center ${busy ? "pointer-events-none opacity-50" : "hover:border-primary"}`}><Upload className="h-7 w-7 text-primary" /><span className="text-sm font-semibold">{sourceName || "Import a class document"}</span><span className="px-3 text-xs text-muted-foreground">PDF, DOCX, TXT, Markdown, CSV · Up to 10 MB</span><input type="file" accept=".pdf,.docx,.txt,.md,.csv" aria-label="Import class document" disabled={!!busy} className="sr-only" onChange={e => { void readFile(e.target.files?.[0]); e.target.value = ""; }} /></label>
      <label className="block text-sm font-semibold">Terms or class notes<textarea aria-label="Terms or class notes" value={text} onChange={e => setText(e.target.value)} maxLength={60000} rows={6} placeholder="Paste your terms, definitions, or class notes here…" className={`${inputClass} mt-2 resize-y`} /></label><p className="text-xs text-muted-foreground">Up to 100 cards per list and 50 pages per PDF. Only extracted text is sent for AI card creation; the original document is not stored. Review generated cards before saving.</p>
      <div className="flex flex-wrap gap-3"><Button onClick={makeCards} disabled={!!busy || !text.trim() || !title.trim()}><Sparkles />{cards.length ? "Regenerate cards" : "Create cards with AI"}</Button><Button variant="secondary" onClick={addBlank} disabled={!!busy || cards.length >= 100}><Plus />Add a card manually</Button></div>
      {busy && <p role="status" className="flex items-center gap-2 text-sm text-primary"><Loader2 className="h-4 w-4 shrink-0 animate-spin" />{busy}</p>}{error && <p role="alert" className="text-sm text-danger">{error}</p>}
    </div>
    {!!cards.length && <section className="mt-8 border-t border-border pt-6"><div className="flex items-center justify-between"><h2 className="font-display text-lg font-bold">Review your cards · {cards.length}</h2><Button onClick={saveList} disabled={!!busy}><Save />Save list</Button></div><div className="mt-5 space-y-4">{cards.map((card, index) => <article key={card.id} className="rounded-lg border border-border bg-card p-4"><div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-semibold text-primary">Card {index + 1}</h3><Button variant="ghost" size="icon" aria-label={`Remove card ${index + 1}`} disabled={!!busy} onClick={() => setCards(previous => previous.filter((_, i) => i !== index))}><Trash2 /></Button></div><div className="grid gap-3 sm:grid-cols-2">{([ ["term", "Term"], ["partOfSpeech", "Part of speech"], ["definition", "Definition"], ["simpleDefinition", "Simple meaning"], ["example", "Example"], ["memoryTip", "Memory tip"], ["synonyms", "Synonyms (comma separated)"] ] as const).map(([field, label]) => <label key={field} className={`block text-xs font-semibold ${field === "definition" || field === "example" ? "sm:col-span-2" : ""}`}>{label}<textarea aria-label={label} disabled={!!busy} rows={field === "definition" ? 3 : 2} value={field === "synonyms" ? card.synonyms.join(", ") : card[field]} onChange={e => edit(index, field, e.target.value)} className={`${inputClass} mt-1 resize-y`} /></label>)}</div></article>)}</div><Button onClick={saveList} disabled={!!busy} className="mt-5 w-full"><Save />Save and study {cards.length} cards</Button></section>}
  </main>;
}