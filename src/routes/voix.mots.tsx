import { createFileRoute } from "@tanstack/react-router";
import { WordsTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/voix/mots")({
  component: WordsTab,
});
