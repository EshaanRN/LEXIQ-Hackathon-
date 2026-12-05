import { VOCAB } from "@/data/vocab";
import type { StudyDeck } from "./deck-schema";

export function builtinDeck(id: string): StudyDeck | undefined {
  if (id !== "sat" && id !== "act") return;
  return {
    id, title: `${id.toUpperCase()} Vocabulary`, sourceName: "Built-in collection", progress: {},
    cards: VOCAB.filter(word => !word.id.startsWith("custom-") && (word.exam === id || word.exam === "both")).map(word => ({
      id: word.id, term: word.word, definition: word.definition, simpleDefinition: word.studentDefinition || word.definition,
      example: word.example, memoryTip: word.mnemonic || word.rootMeaning || "Connect the term to its example.", synonyms: word.synonyms ?? [], partOfSpeech: word.partOfSpeech,
    })),
  };
}