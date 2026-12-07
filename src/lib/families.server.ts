// Which family a request belongs to. Every server function goes through here first, then
// only touches rows whose family_id is that family's (checked by src/test/isolation.test.ts).
import { createHash, createHmac, timingSafeEqual } from "crypto";
import {
  DEFAULT_FAMILY_ID,
  SLUG_PATTERN,
  familyCredential,
  parseCredential,
  storagePath,
  tidyCode,
  type LearnLang,
} from "./family-space";

export type Family = {
  id: string;
  /** "" for the first family. */
  slug: string;
  learnLang: LearnLang;
  codeSalt: string | null;
  codeHash: string | null;
};

/** The family that existed before families did. Its code is the RECORDING_CODE secret. */
export const DEFAULT_FAMILY: Family = {
  id: DEFAULT_FAMILY_ID,
  slug: "",
  learnLang: "tr",
  codeSalt: null,
  codeHash: null,
};

const digest = (value: string) => createHash("sha256").update(value).digest();
const same = (a: string, b: string) => timingSafeEqual(digest(a), digest(b));
// A wrong code answers slowly, so codes cannot be tried quickly one after another.
const slowDown = () => new Promise((resolve) => setTimeout(resolve, 400));

/** True only when the project secret RECORDING_CODE is set and equals the given code. */
export async function isRecordingCode(code: string): Promise<boolean> {
  const expected = process.env["RECORDING_CODE"]?.trim();
  const ok = !!expected && code.length > 0 && same(code.trim(), expected);
  if (!ok) await slowDown();
  return ok;
}

async function loadFamily(slug: string): Promise<Family | null> {
  if (!SLUG_PATTERN.test(slug)) return null;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data } = await supabaseAdmin
    .from("families")
    .select("id, slug, learn_lang, code_salt, code_hash, disabled")
    .eq("slug", slug)
    .maybeSingle();
  if (!data || data.disabled || data.id === DEFAULT_FAMILY_ID) return null;
  return {
    id: data.id,
    slug: data.slug,
    learnLang: data.learn_lang === "fr" ? "fr" : "tr",
    codeSalt: data.code_salt,
    codeHash: data.code_hash,
  };
}

/** The family of an address: "" is the first family. Null when unknown or switched off. */
export async function familyBySlug(slug: string | undefined): Promise<Family | null> {
  return slug ? loadFamily(slug) : DEFAULT_FAMILY;
}

function pepper(): string | null {
  return process.env["FAMILY_TOKEN_SECRET"]?.trim() || null;
}

/**
 * The stored form of a new family's code: salted, slow to compute, and tied to a server
 * secret that is not in the database. Null when that secret is missing (nothing then opens).
 */
export async function hashCode(code: string, salt: string): Promise<string | null> {
  const secret = pepper();
  if (!secret) return null;
  const bytes = (text: string) => new TextEncoder().encode(text);
  const key = await crypto.subtle.importKey("raw", bytes(tidyCode(code)), "PBKDF2", false, [
    "deriveBits",
  ]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(`${salt}:${secret}`), iterations: 20_000 },
    key,
    256,
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** The family a secret code opens, or null. The code of one family never opens another. */
export async function familyByCode(credential: string): Promise<Family | null> {
  const { slug, secret } = parseCredential(credential);
  if (slug) {
    const family = await loadFamily(slug);
    if (family) {
      const hash =
        family.codeSalt && family.codeHash && tidyCode(secret).length > 0
          ? await hashCode(secret, family.codeSalt)
          : null;
      if (hash && family.codeHash && same(hash, family.codeHash)) return family;
      await slowDown();
      return null;
    }
  }
  return (await isRecordingCode(credential)) ? DEFAULT_FAMILY : null;
}

/** The family token is derived from the family's code: changing the code ends every token. */
function tokenOf(family: Family): string | null {
  if (family.id === DEFAULT_FAMILY_ID) {
    const secret = process.env["RECORDING_CODE"]?.trim();
    if (!secret) return null;
    return createHmac("sha256", secret).update("tekrarla-family-v1").digest("hex");
  }
  const secret = pepper();
  if (!secret || !family.codeHash) return null;
  const mac = createHmac("sha256", secret)
    .update(`tekrarla-family-v1:${family.id}:${family.codeHash}`)
    .digest("hex");
  return familyCredential(family.slug, mac);
}

/** The family whose token this is, or null. Names and photos are only given with it. */
export async function familyByToken(token: string | null | undefined): Promise<Family | null> {
  if (!token) return null;
  const { slug } = parseCredential(token);
  const family = slug ? await loadFamily(slug) : DEFAULT_FAMILY;
  if (!family) return null;
  const expected = tokenOf(family);
  return expected && same(token, expected) ? family : null;
}

/** "Bearer <token>" of a request for a photo or a family recording. */
export function bearerToken(request: Request): string | null {
  return /^Bearer (.+)$/.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;
}

/** A device that knows a family's code gets that family's token. */
export async function issueFamilyToken(
  code: string,
): Promise<{ ok: true; token: string } | { ok: false }> {
  const family = await familyByCode(code);
  const token = family ? tokenOf(family) : null;
  return token ? { ok: true, token } : { ok: false };
}

export type Bucket = "recordings" | "card-images" | "family-photos";

/** The files of one family in a bucket. Nothing else reads or writes storage. */
export async function familyFiles(family: Pick<Family, "id">, bucket: Bucket) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const store = supabaseAdmin.storage.from(bucket);
  const at = (file: string) => storagePath(family.id, file);
  return {
    upload: (file: string, bytes: Uint8Array, contentType: string) =>
      store.upload(at(file), bytes, { contentType }),
    remove: (files: string[]) => store.remove(files.map(at)),
    async read(file: string): Promise<ArrayBuffer | null> {
      const { data, error } = await store.download(at(file));
      return error || !data ? null : data.arrayBuffer();
    },
  };
}

const TABLES = [
  "recordings",
  "custom_cards",
  "family_cards",
  "recorder_events",
  "upload_errors",
] as const;
const BUCKETS: Bucket[] = ["recordings", "card-images", "family-photos"];

/**
 * Removes a family's space for good: its rows, its files, then the family itself.
 * The first family can never be removed this way.
 */
export async function purgeFamily(family: Pick<Family, "id">): Promise<boolean> {
  if (family.id === DEFAULT_FAMILY_ID) return false;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const folder = storagePath(family.id, "").replace(/\/$/, "");
  for (const bucket of BUCKETS) {
    const store = supabaseAdmin.storage.from(bucket);
    for (let round = 0; round < 50; round++) {
      const { data } = await store.list(folder, { limit: 1000 });
      if (!data || data.length === 0) break;
      const removed = await store.remove(data.map((file) => `${folder}/${file.name}`));
      if (removed.error) return false;
    }
  }
  for (const table of TABLES) {
    const { error } = await supabaseAdmin.from(table).delete().eq("family_id", family.id);
    if (error) return false;
  }
  const { error } = await supabaseAdmin.from("families").delete().eq("id", family.id);
  return !error;
}
