import { useMemo } from "react";
import { useActivity } from "@/hooks/use-activity";
import { deviceWords, groupActivity } from "@/lib/activity";
import type { Text } from "@/lib/i18n";

type Props = { t: Text; code: string; onBadCode: () => void };

/** Parent screen: who opened the recording page, on what phone, how many sounds arrived. */
export function ActivityPanel({ t, code, onBadCode }: Props) {
  const { events, status, reload: load } = useActivity(code, onBadCode);

  const visits = useMemo(() => groupActivity(events), [events]);
  const when = (iso: string) =>
    new Date(iso).toLocaleString(t.dateLocale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <section className="voices-panel" aria-labelledby="activity-title">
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
                {visit.byParent ? (
                  <span className="ml-2 text-sm font-bold opacity-75">({t.addedByParent})</span>
                ) : null}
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
