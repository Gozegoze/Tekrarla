import { describe, expect, it, vi } from "vitest";

// Any use of the database or of storage by this test is a failure.
vi.mock("@/integrations/supabase/client.server", () => ({
  supabaseAdmin: new Proxy(
    {},
    {
      get() {
        throw new Error("the first family must never be purged");
      },
    },
  ),
}));

describe("removing a family space", () => {
  it("refuses the first family before touching anything", async () => {
    const { purgeFamily } = await import("@/lib/families.server");
    await expect(purgeFamily({ id: "default" })).resolves.toBe(false);
  });
});
