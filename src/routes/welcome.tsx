import { createFileRoute } from "@tanstack/react-router";
import { LandingPage } from "@/components/landing/LandingPage";

export const Route = createFileRoute("/welcome")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Welcome to LEXIQ — Your vocabulary flashcards" },
      {
        name: "description",
        content:
          "Create class flashcards from documents and study vocabulary with clear definitions and examples.",
      },
      { property: "og:title", content: "Welcome to LEXIQ — Your vocabulary flashcards" },
      {
        property: "og:description",
        content:
          "Your class lists, memorable terms, and built-in SAT and ACT collections.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LandingPage,
});
