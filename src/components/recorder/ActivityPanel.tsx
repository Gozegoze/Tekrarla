import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { deviceWords, groupActivity, type RecorderEvent } from "@/lib/activity";
import { listActivity } from "@/lib/custom-cards.functions";
import type { Text } from "@/lib/i18n";

type Props = { t: Text; code: string; onBadCode: () => void };

/** Parent screen: who opened the recording page, on what phone, how many sounds arrived. */
export function ActivityPanel({ t, code, onBadCode }: Props) {
  const list = useServerFn(listActivity);
  const [events, setEvents] = useState<RecorderEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const load = useCallback(async () => {
    setStatus("loading");
    try {
      const result = await list({ data: { code } });
      if (!result.ok) return onBadCode();
      setEvents(result.events);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [list, code, onBadCode]);
  useEffect(() => {
    void load();
  }, [load]);

  const visits = useMemo(() => groupActivity(events), [events]);
  const when = (iso: string) =>
    new Date(iso).toLocaleString(t.dateLocale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section className="voices-panel mt-6" aria-labelledby="activity-title">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="activity-title" className="text-2xl font-extrabold">
          {t.activityTitle}
        </h2>
        <button type="button" className="voices-pill" onClick={() => void load()}>
          {t.refresh}
        </button>
      </div>
      <p className="mt-1 text-lg leading-snug font-medium">{t.activityIntro}</p>
      <p role="status" className="mt-2 text-lg font-bold">
        {status === "loading" ? t.loading : status === "error" ? t.offline : ""}
        {status === "ready" && visits.length === 0 ? t.noActivity : ""}
      </p>
      <ul className="divide-y divide-ink/15">
        {visits.map((visit) => {
          const { device, browser } = deviceWords(visit.userAgent);
          const phone = [device || t.computer, browser].filter(Boolean).join(", ");
          return (
            <li key={visit.key} className="py-2">
              <p className="text-lg leading-tight font-bold">
                {visit.names.length > 0 ? visit.names.join(", ") : t.noName}
              </p>
              <p className="text-sm font-medium opacity-75">
                {when(visit.start)} · {phone}
                {visit.country ? ` · ${visit.country}` : ""}
              </p>
              <p className="text-base font-bold">
                {t.soundsSent(visit.sent)}
                {visit.failed > 0 ? (
                  <span className="voices-fail">
                    {" · "}
                    {t.failures(visit.failed)}
                    {visit.lastError ? ` (${visit.lastError})` : ""}
                  </span>
                ) : null}
              </p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
