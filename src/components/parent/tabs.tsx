import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, FileAudio, Send, SquarePlus, UserPlus } from "lucide-react";
import { ActivityPanel } from "@/components/recorder/ActivityPanel";
import { AddWordsPanel } from "@/components/recorder/AddWordsPanel";
import { FamilyPanel } from "@/components/recorder/FamilyPanel";
import { NotifyPanel } from "@/components/recorder/NotifyPanel";
import { useActivity } from "@/hooks/use-activity";
import { activeNames, deviceWords, lastActivity } from "@/lib/activity";
import { familyMessage, nudgeMessage } from "@/lib/family-message";
import { useParentSpace } from "./context";

/** "Tableau de bord": four figures and the shortcuts. */
export function DashboardTab() {
  const { t, code, forgetCode, cards, cardsState, recordings, family } = useParentSpace();
  const { events, status } = useActivity(code, forgetCode);
  const { voices } = recordings;

  const voiced = cards.filter((card) => voices.has(card.id)).length;
  const unrecorded = cardsState.custom.filter(
    (card) => !card.hidden && !voices.has(card.id),
  ).length;
  const takes = useMemo(() => [...recordings.rows, ...family.rows], [recordings.rows, family.rows]);
  // Counted once per load of the lists, so the figure does not change while reading.
  const active = useMemo(() => activeNames(events, takes, Date.now()), [events, takes]);
  const last = useMemo(() => lastActivity(events, takes), [events, takes]);
  const device = last?.userAgent != null ? deviceWords(last.userAgent) : null;
  const lastPhone = device ? [device.device || t.computer, device.browser].filter(Boolean) : [];
  const when = (iso: string) =>
    new Date(iso).toLocaleString(t.dateLocale, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  const waiting = status === "loading" ? "…" : null;

  return (
    <>
      <h2 className="sr-only">{t.tabDashboard}</h2>
      <ul className="grid grid-cols-2 gap-3">
        <li className="voices-panel parent-stat" data-stat="voiced">
          <span className="parent-figure">
            {recordings.status === "loading" ? "…" : `${voiced} / ${cards.length}`}
          </span>
          <span className="parent-caption">{t.statVoiced}</span>
        </li>
        <li className="voices-panel parent-stat" data-stat="active">
          <span className="parent-figure">{waiting ?? active.length}</span>
          <span className="parent-caption">{t.statActive}</span>
          {active.length > 0 ? (
            <span className="text-sm font-bold opacity-75">{active.join(", ")}</span>
          ) : null}
        </li>
        <li className="voices-panel parent-stat" data-stat="unrecorded">
          <span className="parent-figure">
            {cardsState.status === "loading" ? "…" : unrecorded}
          </span>
          <span className="parent-caption">{t.statUnrecorded}</span>
        </li>
        <li className="voices-panel parent-stat" data-stat="last">
          <span className="parent-caption">{t.statLast}</span>
          {last ? (
            <>
              <span className="text-2xl leading-tight font-extrabold break-words">
                {last.names.length > 0 ? last.names.join(", ") : t.noName}
              </span>
              <span className="text-base font-bold opacity-80">
                {[when(last.at), ...lastPhone].join(" · ")}
              </span>
            </>
          ) : (
            <span className="text-lg font-bold">{waiting ?? t.statNoActivity}</span>
          )}
        </li>
      </ul>

      <section className="voices-panel mt-3" aria-labelledby="shortcuts-title">
        <h2 id="shortcuts-title" className="text-2xl font-extrabold">
          {t.shortcuts}
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <Link to="/voix/mots" className="parent-shortcut">
            <SquarePlus aria-hidden="true" className="size-6 shrink-0" />
            {t.shortcutWords}
          </Link>
          <Link to="/voix/famille" className="parent-shortcut">
            <UserPlus aria-hidden="true" className="size-6 shrink-0" />
            {t.shortcutFamily}
          </Link>
          <Link to="/voix/inviter" className="parent-shortcut">
            <Send aria-hidden="true" className="size-6 shrink-0" />
            {t.shortcutInvite}
          </Link>
          <Link to="/voix/voix" hash="ajouter-son" className="parent-shortcut">
            <FileAudio aria-hidden="true" className="size-6 shrink-0" />
            {t.shortcutSound}
          </Link>
        </div>
      </section>
    </>
  );
}

/** "Mots": add, edit, hide words and redraw their picture. */
export function WordsTab() {
  const { t, lang, code, cardsState, forgetCode } = useParentSpace();
  return (
    <div className="parent-tab">
      <AddWordsPanel
        t={t}
        lang={lang}
        code={code}
        custom={cardsState.custom}
        reload={cardsState.reload}
        onBadCode={forgetCode}
      />
    </div>
  );
}

/** "Famille": the family cards. */
export function FamilyTab() {
  const { t, code, people, family, forgetCode } = useParentSpace();
  return (
    <div className="parent-tab">
      <FamilyPanel t={t} code={code} names={people} family={family} onBadCode={forgetCode} />
    </div>
  );
}

/** "Activité": what happened on the recording page. */
export function ActivityTab() {
  const { t, code, forgetCode } = useParentSpace();
  return <ActivityPanel t={t} code={code} onBadCode={forgetCode} />;
}

/** "Inviter": the recording link and the ready WhatsApp messages. */
export function InviteTab() {
  const { t, link, since, setSince, person, setPerson, fresh, missingFor } = useParentSpace();
  const [copied, setCopied] = useState<"no" | "yes" | "manual">("no");
  const message = person
    ? nudgeMessage({ name: person, count: missingFor(person), link })
    : familyMessage({ words: fresh.map((card) => card.tr), link });

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied("yes");
    } catch {
      setCopied("manual");
    }
  };

  return (
    <div className="parent-tab">
      <section className="voices-panel" aria-labelledby="link-title">
        <h2 id="link-title" className="text-2xl font-extrabold">
          {t.inviteTitle}
        </h2>
        <p className="mt-1 text-lg leading-snug font-medium">{t.inviteText}</p>
        <button
          type="button"
          className="big-button big-button-accent mt-4 w-full"
          onClick={() => void copy()}
        >
          <Copy aria-hidden="true" className="size-7 shrink-0" />
          {t.copy}
        </button>
        <p role="status" className="mt-3 min-h-6 text-base font-bold">
          {copied === "yes" ? t.copied : ""}
          {copied === "manual" ? t.copyManual : ""}
        </p>
        {copied === "manual" ? (
          <input
            readOnly
            value={link}
            aria-label={t.linkLabel}
            onFocus={(e) => e.currentTarget.select()}
            className="voices-input mt-1"
          />
        ) : null}
      </section>
      <NotifyPanel
        t={t}
        since={since}
        onSince={setSince}
        count={fresh.length}
        message={message}
        person={person}
        onEveryone={() => setPerson(null)}
      />
    </div>
  );
}
