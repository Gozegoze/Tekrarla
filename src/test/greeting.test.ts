import { describe, expect, it } from "vitest";
import { GREETING } from "@/lib/i18n";

describe("home greeting", () => {
  it("greets the child by name, in Turkish", () => {
    expect(GREETING.hello("Elif")).toBe("Merhaba Elif!");
  });
  it("says only 'Merhaba!' when no name is configured", () => {
    expect(GREETING.hello("")).toBe("Merhaba!");
    expect(GREETING.hello("   ")).toBe("Merhaba!");
  });
});
