import { queryOptions } from "@tanstack/react-query";
import { listDecks } from "./decks.functions";

export const decksQuery = queryOptions({ queryKey: ["vocabulary-decks"], queryFn: () => listDecks(), staleTime: 0 });