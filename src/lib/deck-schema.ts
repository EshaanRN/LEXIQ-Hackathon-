import { z } from "zod";

export const CardSchema = z.object({
  id: z.string().min(1).max(100),
  term: z.string().trim().min(1).max(150),
  definition: z.string().trim().min(1).max(2000),
  simpleDefinition: z.string().trim().min(1).max(500),
  example: z.string().trim().min(1).max(1500),
  memoryTip: z.string().trim().min(1).max(500),
  synonyms: z.array(z.string().max(100)).max(5),
  partOfSpeech: z.string().max(80),
});
export type StudyCard = z.infer<typeof CardSchema>;
export const CardsSchema = z.array(CardSchema).min(1).max(100).refine(cards => new Set(cards.map(card => card.id)).size === cards.length, "Card ids must be unique.");
export const ImportSchema = z.object({
  title: z.string().trim().min(1).max(100),
  text: z.string().trim().min(2).max(60000),
});
export const ProgressSchema = z.record(z.string().max(100), z.enum(["learning", "known"]));
export type DeckProgress = z.infer<typeof ProgressSchema>;
export type StudyDeck = {
  id: string;
  title: string;
  sourceName: string;
  cards: StudyCard[];
  progress: DeckProgress;
};
export const FREE_STUDY_ACCESS = Object.freeze({ imports: true, customTests: true, satPractice: true, ads: false });