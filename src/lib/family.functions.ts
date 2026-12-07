import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { issueFamilyToken } from "./families.server";
import {
  hideFamilyCard,
  listFamilyData,
  orderFamilyCards,
  saveFamilyCardRow,
} from "./family.server";

const codeSchema = z.string().trim().min(1).max(200);
const idSchema = z
  .string()
  .regex(/^fam-[a-z0-9]+$/)
  .max(40);
const text = z.string().max(200);

/** A device that knows the secret code gets the family token, once. */
export const getFamilyToken = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => issueFamilyToken(data.code));

/** The family cards and the recordings made for them. Needs the family token. */
export const listFamily = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ token: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }) => listFamilyData(data.token));

/** Adds or changes a card. The photo is a square already cut in the browser, as base64. */
export const saveFamilyCard = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        id: idSchema.optional(),
        displayName: text,
        relationFr: text,
        introTr: text,
        recorderName: z.string().max(60),
        photo: z
          .string()
          .max(2_100_000)
          .regex(/^[A-Za-z0-9+/]*={0,2}$/)
          .optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    let photo: Uint8Array | undefined;
    if (data.photo) {
      const raw = atob(data.photo);
      photo = new Uint8Array(raw.length);
      for (let i = 0; i < raw.length; i++) photo[i] = raw.charCodeAt(i);
    }
    return saveFamilyCardRow({
      code: data.code,
      id: data.id,
      displayName: data.displayName,
      relationFr: data.relationFr,
      introTr: data.introTr,
      recorderName: data.recorderName,
      photo,
    });
  });

export const setFamilyCardHidden = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ code: codeSchema, id: idSchema, hidden: z.boolean() }).parse(d),
  )
  .handler(async ({ data }) => hideFamilyCard(data));

export const reorderFamilyCards = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ code: codeSchema, ids: z.array(idSchema).min(1).max(500) }).parse(d),
  )
  .handler(async ({ data }) => orderFamilyCards(data));
