import { createFileRoute } from "@tanstack/react-router";
import { ParentSpace } from "@/components/parent/ParentSpace";

// The parent space of one family: same screens as /voix, with that family's code and data.
export const Route = createFileRoute("/f/$slug/voix")({
  component: ParentSpace,
});
