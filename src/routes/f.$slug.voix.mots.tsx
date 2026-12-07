import { createFileRoute } from "@tanstack/react-router";
import { WordsTab } from "@/components/parent/tabs";

export const Route = createFileRoute("/f/$slug/voix/mots")({
  component: WordsTab,
});
