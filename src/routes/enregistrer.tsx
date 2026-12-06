import { createFileRoute } from "@tanstack/react-router";
import { RecorderPage } from "@/components/recorder/RecorderPage";

export const Route = createFileRoute("/enregistrer")({
  head: () => ({
    meta: [
      { title: "Kelimeleri kaydedin · Tekrarla !" },
      { name: "description", content: "Tekrarla ! resimli kelime kartları için sesinizi kaydedin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: RecorderPage,
});
