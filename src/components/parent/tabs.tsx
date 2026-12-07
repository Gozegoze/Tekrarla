import { useMemo, useState } from "react";
import { AppLink } from "@/components/AppLink";
import { ChevronRight, Copy, FileAudio, Send, SquarePlus, UserPlus } from "lucide-react";
import { ActivityPanel } from "@/components/recorder/ActivityPanel";
import { AddWordsPanel } from "@/components/recorder/AddWordsPanel";
import { FamilyPanel } from "@/components/recorder/FamilyPanel";
import { NotifyPanel } from "@/components/recorder/NotifyPanel";
import { useActivity } from "@/hooks/use-activity";
import { activeNames, deviceWords, lastActivity } from "@/lib/activity";
import { familyMessage, nudgeMessage } from "@/lib/family-message";
import { sameName } from "@/lib/recordings";
import { useParentSpace } from "./context";

/** "Tableau de bord": four figures, the shortcuts, the last activity and the settings. */
export function DashboardTab() {
  const { t, code, forgetCode, cards, cardsState, recordings, family, settings, update } =
    useParentSpace();
  const { events, status } = useActivity(code, forgetCode);
  const { voices } = recordings;

  const voiced = cards.filter((card) => voices.has(card.id)).length;
  const unrecorded = cardsState.custom.filter(
    (card) => !card.hidden && !voices.has(card.id),
  ).length;
  const takes = useMemo(() => [...recordings.rows, ...family.rows], [recordings.rows, family.rows]);
  // Everyone who lent their voice at least once.
  const voicesCount = useMemo(() => {
    const names: string[] = [];
    for (const take of takes) {
      if (!names.some((known) => sameName(known, take.recorder_name))) {
        names.push(take.recorder_name);
      }
    }
    return names.length;
  }, [takes]);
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
        <li className="parent-stat" data-stat="voiced">
          <span className="parent-figure">
            {recordings.status === "loading" ? "…" : `${voiced} / ${cards.length}`}
          </span>
          <span className="parent-caption">{t.statVoiced}</span>
        </li>
        <li className="parent-stat" data-stat="active">
          <span className="parent-figure">{waiting ?? active.length}</span>
          <span className="parent-caption">{t.statActive}</span>
          {active.length > 0 ? (
            <span className="text-sm font-bold break-words">{active.join(", ")}</span>
          ) : null}
        </li>
        <li className="parent-stat" data-stat="unrecorded">
          <span className="parent-figure">
            {cardsState.status === "loading" ? "…" : unrecorded}
          </span>
          <span className="parent-caption">{t.statUnrecorded}</span>
        </li>
        <li className="parent-stat" data-stat="people">
          <span className="parent-figure">
            {recordings.status === "loading" ? "…" : voicesCount}
          </span>
          <span className="parent-caption">{t.statPeople}</span>
        </li>
      </ul>

      <section className="mt-6" aria-labelledby="shortcuts-title">
        <h2 id="shortcuts-title" className="text-2xl font-extrabold">
          {t.shortcuts}
        </h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <AppLink page="mots" className="parent-shortcut">
            <span className="icon-square" data-hue="green">
              <SquarePlus aria-hidden="true" className="size-6" />
            </span>
            {t.shortcutWords}
            <ChevronRight aria-hidden="true" className="size-5 opacity-50" />
          </AppLink>
          <AppLink page="famille" className="parent-shortcut">
            <span className="icon-square" data-hue="coral">
              <UserPlus aria-hidden="true" className="size-6" />
            </span>
            {t.shortcutFamily}
            <ChevronRight aria-hidden="true" className="size-5 opacity-50" />
          </AppLink>
          <AppLink page="inviter" className="parent-shortcut">
            <span className="icon-square" data-hue="purple">
              <Send aria-hidden="true" className="size-6" />
            </span>
            {t.shortcutInvite}
            <ChevronRight aria-hidden="true" className="size-5 opacity-50" />
          </AppLink>
          <AppLink page="voix-tab" hash="ajouter-son" className="parent-shortcut">
            <span className="icon-square" data-hue="blue">
              <FileAudio aria-hidden="true" className="size-6" />
            </span>
            {t.shortcutSound}
            <ChevronRight aria-hidden="true" className="size-5 opacity-50" />
          </AppLink>
        </div>
      </section>

      <section className="voices-panel mt-6" aria-labelledby="last-title" data-stat="last">
        <h2 id="last-title" className="text-2xl font-extrabold">
          {t.statLast}
        </h2>
        {last ? (
          <>
            <p className="mt-2 text-xl leading-tight font-extrabold break-words">
              {last.names.length > 0 ? last.names.join(", ") : t.noName}
            </p>
            <p className="text-base font-bold text-muted-foreground">
              {[when(last.at), ...lastPhone].join(" · ")}
            </p>
          </>
        ) : (
          <p className="mt-2 text-lg font-bold">{waiting ?? t.statNoActivity}</p>
        )}
        <AppLink page="activite" className="voices-pill mt-3">
          {t.seeActivity}
        </AppLink>
      </section>

      <section className="voices-panel mt-3" aria-labelledby="settings-title">
        <h2 id="settings-title" className="text-2xl font-extrabold">
          {t.settingsMenu}
        </h2>
        <label className="voices-field mt-3">
          {t.childName}
          <input
            type="text"
            value={settings.childName}
            onChange={(e) => update({ childName: e.target.value.slice(0, 30) })}
            autoComplete="off"
            maxLength={30}
            className="voices-input"
          />
          <span className="text-sm font-medium text-muted-foreground">{t.childNameHelp}</span>
        </label>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
          <div className="min-w-0">
            <p className="text-base font-extrabold">{t.childMode}</p>
            <p className="text-sm leading-snug font-medium text-muted-foreground">
              {t.childModeHelp}
            </p>
          </div>
          <button
            type="button"
            aria-pressed={settings.childMode}
            aria-label={t.childMode}
            className="voices-choice shrink-0"
            onClick={() => update({ childMode: !settings.childMode })}
          >
            {settings.childMode ? t.childModeOn : t.childModeOff}
          </button>
        </div>
        <button type="button" className="voices-pill mt-4" onClick={forgetCode}>
          {t.changeCode}
        </button>
      </section>
    </>
  );
}

/** "Mots": add, edit, hide words and redraw their picture. */
export function WordsTab() {
  const { t, lang, code, space, cardsState, forgetCode } = useParentSpace();
  return (
    <div className="parent-tab">
      <AddWordsPanel
        t={t}
        lang={lang}
        space={space}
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
  const { t, code, space, people, family, forgetCode } = useParentSpace();
  return (
    <div className="parent-tab">
      <FamilyPanel
        t={t}
        code={code}
        space={space}
        names={people}
        family={family}
        onBadCode={forgetCode}
      />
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
  const { t, link, since, setSince, person, setPerson, fresh, missingFor, space, family } =
    useParentSpace();
  // The message is for the people who record: it is in the language the child learns.
  const about = { link, child: family.childName, lang: space.learnLang };
  const [copied, setCopied] = useState<"no" | "yes" | "manual">("no");
  const message = person
    ? nudgeMessage({ ...about, name: person, count: missingFor(person) })
    : familyMessage({ ...about, words: fresh.map((card) => card.tr) });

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
