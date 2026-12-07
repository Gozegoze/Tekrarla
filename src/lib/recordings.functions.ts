import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader } from "@tanstack/react-start/server";
import { z } from "zod";
import { familyByCode } from "./families.server";
import {
  listRecordingRows,
  removeRecording,
  reportUploadError,
  saveRecording,
} from "./recordings.server";

const codeSchema = z.string().trim().min(1).max(200);
/** The slug of a family's address; absent for the first family. */
const slugSchema = z.string().regex(/^[a-z0-9]{10}$/);
const cardIdSchema = z
  .string()
  .regex(/^[a-z0-9-]+$/)
  .max(100);

/** Which cards have a recorded voice, and whose. Needed to play them, so anyone may ask. */
export const listRecordings = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ family: slugSchema.optional() }).optional().parse(d))
  .handler(async ({ data }) => listRecordingRows(data?.family));

/** Tells whether the secret code of a recording link is the right one. */
export const checkRecordingCode = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ code: codeSchema }).parse(d))
  .handler(async ({ data }) => ({ ok: (await familyByCode(data.code)) !== null }));

const nameSchema = z.string().max(60);
// A phone may name its audio type in any way, or not at all: the server decides what it is.
const typeSchema = z.string().max(120);

/** Stores one recording. The secret code is checked before anything is accepted. */
export const uploadRecording = createServerFn({ method: "POST" })
  .inputValidator((d) => {
    if (!(d instanceof FormData)) throw new Error("invalid");
    const file = d.get("file");
    if (!(file instanceof Blob)) throw new Error("invalid");
    const fields = z
      .object({ code: codeSchema, cardId: cardIdSchema, name: nameSchema })
      .parse({ code: d.get("code"), cardId: d.get("cardId"), name: d.get("name") ?? "" });
    return { ...fields, file, byParent: d.get("byParent") === "1" };
  })
  .handler(async ({ data }) =>
    saveRecording({
      code: data.code,
      cardId: data.cardId,
      name: data.name,
      bytes: new Uint8Array(await data.file.arrayBuffer()),
      type: data.file.type.slice(0, 120),
      byParent: data.byParent,
      userAgent: getRequestHeader("user-agent") ?? "",
      country: getRequestHeader("cf-ipcountry") ?? "",
    }),
  );

/**
 * The same recording sent as text, for a phone or network that does not let a file through.
 * 11.2 million characters of base64 are 8 MB of sound.
 */
export const uploadRecordingAsText = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        cardId: cardIdSchema,
        name: nameSchema,
        type: typeSchema,
        byParent: z.boolean().optional(),
        audio: z
          .string()
          .max(11_200_000)
          .regex(/^[A-Za-z0-9+/]*={0,2}$/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => {
    const text = atob(data.audio);
    const bytes = new Uint8Array(text.length);
    for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
    return saveRecording({
      code: data.code,
      cardId: data.cardId,
      name: data.name,
      bytes,
      type: data.type,
      byParent: data.byParent ?? false,
      userAgent: getRequestHeader("user-agent") ?? "",
      country: getRequestHeader("cf-ipcountry") ?? "",
    });
  });

/** A phone tells that sending a recording failed, so it can be diagnosed without the phone. */
export const reportUploadProblem = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        code: codeSchema,
        cardId: z.string().max(100),
        name: nameSchema,
        message: z.string().max(500),
        mime: typeSchema,
        size: z.number().int().min(0).max(1_000_000_000),
      })
      .parse(d),
  )
  .handler(async ({ data }) =>
    reportUploadError({
      ...data,
      userAgent: getRequestHeader("user-agent") ?? "",
      country: getRequestHeader("cf-ipcountry") ?? "",
    }),
  );

export const deleteRecording = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ code: codeSchema, cardId: cardIdSchema, name: nameSchema }).parse(d),
  )
  .handler(async ({ data }) => removeRecording(data));
