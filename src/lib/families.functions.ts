import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { createFamilySpace, creationOpen, publicFamilyInfo } from "./family-create.server";
import { familyByCode, purgeFamily } from "./families.server";

const codeSchema = z.string().trim().min(1).max(200);
const slugSchema = z.string().regex(/^[a-z0-9]{10}$/);

/** The language a family's child learns, from the slug of its address. Null when unknown. */
export const getFamilyInfo = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ family: slugSchema }).parse(d))
  .handler(async ({ data }) => publicFamilyInfo(data.family));

/** Whether "the same app for my child" can be offered right now. */
export const canCreateFamily = createServerFn({ method: "GET" }).handler(async () => ({
  open: await creationOpen(),
}));

/** Opens a new family space, in the other language, for someone who holds a valid code. */
export const createFamily = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        childName: z.string().max(60),
        parentName: z.string().max(60),
        newCode: z.string().max(200),
      })
      .parse(d),
  )
  .handler(async ({ data }) => createFamilySpace(data));

/**
 * Removes a whole family space with everything in it. Needs that family's own code, and
 * never applies to the first family.
 */
export const deleteFamilySpace = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => {
    const family = await familyByCode(data.code);
    return { ok: family ? await purgeFamily(family) : false };
  });
