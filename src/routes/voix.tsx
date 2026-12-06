import { createFileRoute } from "@tanstack/react-router";
import { VoicesPage } from "@/components/recorder/VoicesPage";

export const Route = createFileRoute("/voix")({
  head: () => ({
    meta: [
      { title: "Voix enregistrées · Tekrarla !" },
      { name: "description", content: "Les voix enregistrées pour l'imagier Tekrarla !" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: VoicesPage,
});
