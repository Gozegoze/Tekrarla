// Pure rules for the "Activité" list: what happened on the recording page, phone by phone.

export const RECORDER_EVENTS = [
  "open",
  "name",
  "upload_start",
  "upload_ok",
  "upload_fail",
] as const;
export type RecorderEventName = (typeof RECORDER_EVENTS)[number];

export type RecorderEvent = {
  created_at: string;
  recorder_name: string | null;
  event: string;
  card_id: string;
  user_agent: string;
  country: string;
  error: string;
  /** The sound was added from the parent space, on behalf of the contributor. */
  by_parent: boolean;
};

/** A phone and its browser in plain words: "iPhone" + "Safari", "Android" + "WhatsApp". */
export function deviceWords(userAgent: string): { device: string; browser: string } {
  const ua = userAgent;
  const device = /iPhone/.test(ua)
    ? "iPhone"
    : /iPad/.test(ua)
      ? "iPad"
      : /Android/.test(ua)
        ? /SM-|SAMSUNG|SamsungBrowser/i.test(ua)
          ? "Samsung"
          : "Android"
        : /Macintosh|Mac OS X/.test(ua)
          ? "Mac"
          : /Windows/.test(ua)
            ? "Windows"
            : "";
  const browser = /WhatsApp/i.test(ua)
    ? "WhatsApp"
    : /Instagram/.test(ua)
      ? "Instagram"
      : /FBAN|FBAV|FB_IAB/.test(ua)
        ? "Facebook"
        : /SamsungBrowser/.test(ua)
          ? "Samsung Internet"
          : /EdgA?\/|EdgiOS/.test(ua)
            ? "Edge"
            : /Firefox|FxiOS/.test(ua)
              ? "Firefox"
              : /Chrome|CriOS/.test(ua)
                ? "Chrome"
                : /Safari/.test(ua)
                  ? "Safari"
                  : "";
  return { device, browser };
}

export type Visit = {
  key: string;
  /** First and last thing seen from this phone that day. */
  start: string;
  end: string;
  names: string[];
  userAgent: string;
  country: string;
  sent: number;
  failed: number;
  lastError: string;
  /** Sounds the parent added for these people, not a visit of theirs. */
  byParent: boolean;
};

/** One line per phone and per day, newest first. */
export function groupActivity(events: readonly RecorderEvent[]): Visit[] {
  const visits = new Map<string, Visit>();
  const sorted = [...events].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  for (const event of sorted) {
    const key = `${event.created_at.slice(0, 10)}|${event.user_agent}${event.by_parent ? "|parent" : ""}`;
    const visit = visits.get(key) ?? {
      key,
      start: event.created_at,
      end: event.created_at,
      names: [],
      userAgent: event.user_agent,
      country: "",
      sent: 0,
      failed: 0,
      lastError: "",
      byParent: event.by_parent,
    };
    visit.end = event.created_at;
    if (event.country) visit.country = event.country;
    const name = event.recorder_name?.trim();
    if (name && !visit.names.includes(name)) visit.names.push(name);
    if (event.event === "upload_ok") visit.sent += 1;
    if (event.event === "upload_fail") {
      visit.failed += 1;
      visit.lastError = event.error;
    }
    visits.set(key, visit);
  }
  return [...visits.values()].sort((a, b) => Date.parse(b.end) - Date.parse(a.end));
}

type Take = { card_id: string; recorder_name: string; created_at: string };

/** The recordings people made themselves: those the parent added for them are left out. */
export function ownTakes<T extends Take>(
  rows: readonly T[],
  events: readonly RecorderEvent[],
): T[] {
  const key = (name: string, cardId: string) => `${name.trim().toLocaleLowerCase("tr")}|${cardId}`;
  // The latest successful send of each take says who made it.
  const byParent = new Map<string, boolean>();
  const sorted = [...events].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  for (const event of sorted) {
    if (event.event !== "upload_ok" || !event.recorder_name) continue;
    byParent.set(key(event.recorder_name, event.card_id), event.by_parent);
  }
  return rows.filter((row) => !byParent.get(key(row.recorder_name, row.card_id)));
}

/**
 * Who took part themselves in the last days, in name order: they used the recording page
 * or one of their own recordings arrived.
 */
export function activeNames(
  events: readonly RecorderEvent[],
  rows: readonly Take[],
  now: number,
  days = 7,
): string[] {
  const from = now - days * 24 * 60 * 60 * 1000;
  const names = new Map<string, string>();
  const add = (raw: string | null, at: string) => {
    const name = raw?.trim();
    if (!name || Date.parse(at) < from) return;
    const key = name.toLocaleLowerCase("tr");
    if (!names.has(key)) names.set(key, name);
  };
  for (const row of ownTakes(rows, events)) add(row.recorder_name, row.created_at);
  for (const event of events) if (!event.by_parent) add(event.recorder_name, event.created_at);
  return [...names.values()].sort((a, b) => a.localeCompare(b, "tr"));
}

/** The latest sign of someone: a visit of the recording page, or a recording of their own. */
export function lastActivity(
  events: readonly RecorderEvent[],
  rows: readonly Take[],
): { names: string[]; at: string; userAgent: string | null } | null {
  const visit = groupActivity(events).find((v) => !v.byParent);
  const take = ownTakes(rows, events).reduce<Take | null>(
    (latest, row) => (!latest || row.created_at > latest.created_at ? row : latest),
    null,
  );
  if (visit && (!take || Date.parse(visit.end) >= Date.parse(take.created_at))) {
    return { names: visit.names, at: visit.end, userAgent: visit.userAgent };
  }
  return take ? { names: [take.recorder_name], at: take.created_at, userAgent: null } : null;
}
