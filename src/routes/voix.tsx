import { createFileRoute } from "@tanstack/react-router";
import { ParentSpace } from "@/components/parent/ParentSpace";

// The parent space. Its tabs are the child routes; the code screen is shown in their place
// until the secret code has been entered on this device.
export const Route = createFileRoute("/voix")({
  head: () => ({
    meta: [
      { title: "Espace parent · Tekrarla !" },
      { name: "description", content: "L'espace parent de l'imagier Tekrarla !" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ParentSpace,
});
