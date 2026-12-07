import { cleanName } from "./recordings";
import type { RecorderEvent, RecorderEventName } from "./activity";

export type EventInput = {
  familyId: string;
  event: RecorderEventName;
  name?: string | undefined;
  cardId?: string | undefined;
  mime?: string | undefined;
  size?: number | undefined;
  error?: string | undefined;
  byParent?: boolean | undefined;
  userAgent: string;
  country: string;
};

/** Notes what happened on the recording page, to diagnose without the phone. Never throws. */
export async function logRecorderEvent(input: EventInput): Promise<void> {
  try {
    const name = cleanName(input.name ?? "");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await supabaseAdmin.from("recorder_events").insert({
      family_id: input.familyId,
      event: input.event,
      recorder_name: name || null,
      card_id: (input.cardId ?? "").slice(0, 100),
      mime: (input.mime ?? "").slice(0, 120),
      size: Math.max(0, Math.round(input.size ?? 0)),
      user_agent: input.userAgent.slice(0, 400),
      country: input.country.slice(0, 8),
      error: (input.error ?? "").slice(0, 500),
      by_parent: input.byParent ?? false,
    });
  } catch {
    // the diary is a help, never a reason to fail
  }
}

/** The latest events, newest first, for the parent's "Activité" list. */
export async function listRecorderEvents(familyId: string): Promise<RecorderEvent[]> {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("recorder_events")
    .select("created_at, recorder_name, event, card_id, user_agent, country, error, by_parent")
    .eq("family_id", familyId)
    .order("created_at", { ascending: false })
    .limit(2000);
  if (error) throw new Error("list failed");
  return data;
}
