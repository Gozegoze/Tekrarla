import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { RECORDER_EVENTS } from "./activity";
import { listRecorderEvents, logRecorderEvent } from "./activity.server";
import { MAX_CARDS_AT_ONCE } from "./custom-cards";
import {
  createCustomCards,
  editCustomCard,
  hideCustomCard,
  listCustomCardRows,
  makeCardImage,
} from "./custom-cards.server";
import { familyByCode } from "./families.server";

const codeSchema = z.string().trim().min(1).max(200);
const idSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  .max(100);
const text = z.string().max(200);
const cardSchema = z.object({ tr: text, fr: text, sound: text, emoji: z.string().max(32) });

/** The words added from the parent screen. Needed to show them, so anyone may ask. */
export const listCustomCards = createServerFn({ method: "GET" })
  .inputValidator((d) =>
    z
      .object({ family: z.string().regex(/^[a-z0-9]{10}$/).optional() })
      .optional()
      .parse(d),
  )
  .handler(async ({ data }) => listCustomCardRows(data?.family));

export const addCustomCards = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        categoryId: idSchema,
        cards: z.array(cardSchema).min(1).max(MAX_CARDS_AT_ONCE),
      })
      .parse(d),
  )
  .handler(async ({ data }) => createCustomCards(data));

export const updateCustomCard = createServerFn({ method: "POST" })
  .inputValidator((d) => cardSchema.extend({ code: codeSchema, id: idSchema }).parse(d))
  .handler(async ({ data }) => editCustomCard(data));

export const setCustomCardHidden = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ code: codeSchema, id: idSchema, hidden: z.boolean() }).parse(d),
  )
  .handler(async ({ data }) => hideCustomCard(data));

/** Draws the picture of one added word. Takes up to a minute. */
export const generateCardImage = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema, id: idSchema }).parse(d))
  .handler(async ({ data }) => makeCardImage(data));

/** The recording page tells what it is doing (opened, name typed, sending). Needs the code. */
export const recordRecorderEvent = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        event: z.enum(RECORDER_EVENTS),
        name: z.string().max(60).optional(),
        cardId: z.string().max(100).optional(),
        mime: z.string().max(120).optional(),
        size: z.number().int().min(0).max(1_000_000_000).optional(),
        error: z.string().max(500).optional(),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const family = await familyByCode(data.code);
    if (!family) return { ok: false };
    await logRecorderEvent({
      familyId: family.id,
      event: data.event,
      name: data.name,
      cardId: data.cardId,
      mime: data.mime,
      size: data.size,
      error: data.error,
      userAgent: getRequestHeader("user-agent") ?? "",
      country: getRequestHeader("cf-ipcountry") ?? "",
    });
    return { ok: true };
  });

/** The parent's "Activité" list. Names and phones are shown only with the code. */
export const listActivity = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => {
    const family = await familyByCode(data.code);
    if (!family) return { ok: false as const };
    return { ok: true as const, events: await listRecorderEvents(family.id) };
  });
