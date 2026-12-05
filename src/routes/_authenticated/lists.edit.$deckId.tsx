import { createFileRoute, notFound } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { decksQuery } from "@/lib/deck-query";
import { ListEditor } from "./lists.new";

export const Route = createFileRoute("/_authenticated/lists/edit/$deckId")({ ssr: false,
  loader: async ({ params, context }) => { const decks = await context.queryClient.ensureQueryData(decksQuery); if (!decks.some(deck => deck.id === params.deckId)) throw notFound(); },
  head: () => ({ meta: [
    { title: "Edit your flashcards · LEXIQ" }, { name: "description", content: "Edit your vocabulary terms, definitions, examples, and memory tips." }, { property: "og:title", content: "Edit your flashcards · LEXIQ" }, { property: "og:description", content: "Keep your class flashcards accurate and personal." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }), component: EditList,
});
function EditList() { const { deckId } = Route.useParams(); const { data: decks } = useSuspenseQuery(decksQuery); const deck = decks.find(deck => deck.id === deckId); return deck ? <ListEditor key={deck.id} initialDeck={deck} /> : null; }