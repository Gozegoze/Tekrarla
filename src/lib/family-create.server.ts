// Self-service: a contributor of one family opens the same app for their own child, in the
// other language. Needs a valid code of the family they come from.
import {
  DEFAULT_FAMILY_ID,
  FAMILIES_IN_ALL,
  FAMILIES_PER_DAY,
  FAMILIES_PER_SOURCE_PER_DAY,
  MIN_CODE_LENGTH,
  otherLang,
  tidyCode,
  type LearnLang,
} from "./family-space";
import { familyByCode, familyBySlug, hashCode, issueFamilyToken } from "./families.server";
import { cleanName } from "./recordings";
import { familyCredential } from "./family-space";

/**
 * New families can only be made once the database lets two families record the same card
 * under the same first name (the old rule is dropped after the new code is published).
 * The preview is always open, so the feature can be tried before that.
 */
export async function creationOpen(): Promise<boolean> {
  if (import.meta.env.DEV) return true;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.rpc("family_creation_open");
  return !error && data === true;
}

function randomText(length: number): string {
  const letters = "abcdefghijklmnopqrstuvwxyz0123456789";
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((byte) => letters[byte % letters.length]).join("");
}

export type CreateResult =
  | { ok: true; slug: string; learnLang: LearnLang; token: string }
  | { ok: false; reason: "code" | "closed" | "invalid" | "limit" | "server" };

export async function createFamilySpace(input: {
  code: string;
  childName: string;
  parentName: string;
  newCode: string;
}): Promise<CreateResult> {
  const source = await familyByCode(input.code);
  if (!source) return { ok: false, reason: "code" };
  if (!(await creationOpen())) return { ok: false, reason: "closed" };
  const childName = cleanName(input.childName).slice(0, 30);
  const parentName = cleanName(input.parentName);
  const code = tidyCode(input.newCode);
  if (!childName || !parentName || code.length < MIN_CODE_LENGTH || code.length > 80) {
    return { ok: false, reason: "invalid" };
  }

  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const dayAgo = new Date(Date.now() - 24 * 3600 * 1000).toISOString();
  const count = (query: PromiseLike<{ count: number | null; error: unknown }>) =>
    Promise.resolve(query).then((r) => (r.error ? Number.POSITIVE_INFINITY : (r.count ?? 0)));
  const families = () => supabaseAdmin.from("families").select("id", { count: "exact", head: true });
  const [fromSource, today, all] = await Promise.all([
    count(families().eq("created_by_family_id", source.id).gte("created_at", dayAgo)),
    count(families().neq("id", DEFAULT_FAMILY_ID).gte("created_at", dayAgo)),
    count(families().neq("id", DEFAULT_FAMILY_ID)),
  ]);
  if (
    fromSource >= FAMILIES_PER_SOURCE_PER_DAY ||
    today >= FAMILIES_PER_DAY ||
    all >= FAMILIES_IN_ALL
  ) {
    return { ok: false, reason: "limit" };
  }

  const salt = randomText(24);
  const hash = await hashCode(code, salt);
  if (!hash) return { ok: false, reason: "server" };
  const slug = randomText(10);
  const learnLang = otherLang(source.learnLang);
  const { error } = await supabaseAdmin.from("families").insert({
    id: randomText(16),
    slug,
    learn_lang: learnLang,
    child_name: childName,
    parent_name: parentName,
    code_salt: salt,
    code_hash: hash,
    created_by_family_id: source.id,
    created_by_name: parentName,
  });
  if (error) return { ok: false, reason: "server" };
  const issued = await issueFamilyToken(familyCredential(slug, code));
  if (!issued.ok) return { ok: false, reason: "server" };
  return { ok: true, slug, learnLang, token: issued.token };
}

/** What anyone may know of a family from its address: only the language its child learns. */
export async function publicFamilyInfo(slug: string): Promise<{ learnLang: LearnLang } | null> {
  const family = await familyBySlug(slug);
  return family ? { learnLang: family.learnLang } : null;
}
