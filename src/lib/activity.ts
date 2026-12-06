// Pure rules for the "Activité" list: what happened on the recording page, phone by phone.

export const RECORDER_EVENTS = ["open", "name", "upload_start", "upload_ok", "upload_fail"] as const;
export type RecorderEventName = (typeof RECORDER_EVENTS)[number];

export type RecorderEvent = {
  created_at: string;
  recorder_name: string | null;
  event: string;
  card_id: string;
  user_agent: string;
  country: string;
  error: string;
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
};

/** One line per phone and per day, newest first. */
export function groupActivity(events: readonly RecorderEvent[]): Visit[] {
  const visits = new Map<string, Visit>();
  const sorted = [...events].sort((a, b) => Date.parse(a.created_at) - Date.parse(b.created_at));
  for (const event of sorted) {
    const key = `${event.created_at.slice(0, 10)}|${event.user_agent}`;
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
