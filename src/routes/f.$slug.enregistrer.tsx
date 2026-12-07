import { createFileRoute } from "@tanstack/react-router";
import { RecorderPage } from "@/components/recorder/RecorderPage";

// The recording page of one family, in the language its child learns.
export const Route = createFileRoute("/f/$slug/enregistrer")({
  component: RecorderPage,
});
