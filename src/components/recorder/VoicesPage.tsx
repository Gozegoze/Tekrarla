import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, Copy, Play, Trash2 } from "lucide-react";
import { useDocumentLang } from "@/hooks/use-document-lang";
import { useCards } from "@/hooks/use-cards";
import { useFamily } from "@/hooks/use-family";
import { useRecordings } from "@/hooks/use-recordings";
import { useSettings } from "@/hooks/use-settings";
import { categoryCards } from "@/lib/cards";
import { addedSince } from "@/lib/custom-cards";
import { familyMessage, nudgeMessage } from "@/lib/family-message";
import { ActivityPanel } from "./ActivityPanel";
import { AddWordsPanel } from "./AddWordsPanel";
import { FamilyPanel } from "./FamilyPanel";
import { LAST_NOTIFY_KEY, NotifyPanel } from "./NotifyPanel";
import { TEXT, type Text } from "@/lib/i18n";
import { checkRecordingCode, deleteRecording } from "@/lib/recordings.functions";
import { ALL_VOICES, recordingLink, recordingUrl, type RecordingRow } from "@/lib/recordings";

const CODE_KEY = "tekrarla:recording-code";

type RowProps = {
  t: Text;
  /** Main line: the card when listing a person's recordings, the person when listing a card's voices. */
  heading: string;
  headingLang?: string;
  title: string;
  row: RecordingRow;
  confirming: boolean;
  onPlay: () => void;
  onAskDelete: () => void;
  onDelete: () => void;
  onCancel: () => void;
};

/** One recording: who or what, when, listen, delete. */
function VoiceRow({
  t,
  heading,
  headingLang,
  title,
  row,
  confirming,
  onPlay,
  onAskDelete,
  onDelete,
  onCancel,
}: RowProps) {
  const date = new Date(row.created_at).toLocaleDateString(t.dateLocale);
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2">
      <span className="min-w-0">
        <span lang={headingLang} className="block text-lg leading-tight font-bold">
          {heading}
        </span>
        <span className="block text-sm font-medium opacity-75">{t.onDate(date)}</span>
      </span>
      <span className="flex shrink-0 gap-2">
        <button
          type="button"
          className="voices-action"
          aria-label={t.listen(title, row.recorder_name)}
          onClick={onPlay}
        >
          <Play aria-hidden="true" className="size-5" />
        </button>
        {confirming ? (
          <button
            type="button"
            className="voices-action voices-action-danger px-3"
            onClick={onDelete}
            onBlur={onCancel}
          >
            {t.confirmDelete}
          </button>
        ) : (
          <button
            type="button"
            className="voices-action"
            aria-label={t.remove(title, row.recorder_name)}
            onClick={onAskDelete}
          >
            <Trash2 aria-hidden="true" className="size-5" />
          </button>
        )}
      </span>
    </li>
  );
}

/** Parent screen: who recorded what, which voice plays, listen, delete, and copy the secret link. */
export function VoicesPage() {
  const { rows, voices, names, status, reload } = useRecordings();
  const { settings, update } = useSettings();
  const t = TEXT[settings.lang];
  useDocumentLang(settings.lang);
  const check = useServerFn(checkRecordingCode);
  const remove = useServerFn(deleteRecording);

  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [codeNote, setCodeNote] = useState("");
  const [copied, setCopied] = useState<"no" | "yes" | "manual">("no");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { custom, categories, reload: reloadCards } = useCards();
  // "Prévenir la famille": words added since this moment, and whom the message is for.
  const [since, setSince] = useState("");
  const [person, setPerson] = useState<string | null>(null);
  const notifyRef = useRef<HTMLDivElement | null>(null);
  // Entering the code once also lets this device see the family cards.
  const family = useFamily(code);

  useEffect(() => {
    try {
      setCode(window.localStorage.getItem(CODE_KEY) ?? "");
      setSince(window.localStorage.getItem(LAST_NOTIFY_KEY) ?? "");
    } catch {
      // no storage: the code is asked again
    }
    return () => audioRef.current?.pause();
  }, []);

  const groups = useMemo(
    () => categories.map((category) => ({ category, cards: categoryCards(category) })),
    [categories],
  );
  const cards = useMemo(() => groups.flatMap((g) => g.cards), [groups]);
  const total = cards.length;
  const totalDone = cards.filter((c) => voices.has(c.id)).length;
  const link = code ? recordingLink(window.location.origin, code) : "";
  // The chosen voice, as long as that person still has recordings.
  const choice = names.includes(settings.voice) ? settings.voice : ALL_VOICES;

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (!value) return;
    setCodeNote(t.checking);
    try {
      const result = await check({ data: { code: value } });
      if (!result.ok) return setCodeNote(t.wrongCode);
      setCode(value);
      setInput("");
      setCodeNote("");
      try {
        window.localStorage.setItem(CODE_KEY, value);
      } catch {
        // kept for this visit only
      }
    } catch {
      setCodeNote(t.offline);
    }
  };

  const forgetCode = useCallback(() => {
    setCode("");
    setCopied("no");
    try {
      window.localStorage.removeItem(CODE_KEY);
    } catch {
      // nothing stored
    }
  }, []);

  const fresh = useMemo(() => addedSince(custom, since), [custom, since]);
  /** How many of the new words this person has not recorded yet. */
  const missingFor = (name: string) =>
    fresh.filter(
      (card) => !rows.some((row) => row.recorder_name === name && row.card_id === card.id),
    ).length;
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

  const play = (filePath: string) => {
    const audio = (audioRef.current ??= new Audio());
    audio.src = recordingUrl(filePath);
    void audio.play().catch(() => setNote(t.cannotPlay));
  };

  const erase = async (row: RecordingRow) => {
    if (!code) {
      setConfirming(null);
      return setNote(t.needCode);
    }
    try {
      const result = await remove({
        data: { code, cardId: row.card_id, name: row.recorder_name },
      });
      setNote(result.ok ? "" : t.codeExpired);
      if (!result.ok) forgetCode();
      await reload();
    } catch {
      setNote(t.offline);
    }
    setConfirming(null);
  };

  const rowProps = (key: string, row: RecordingRow, title: string) => ({
    t,
    title,
    row,
    confirming: confirming === key,
    onPlay: () => play(row.file_path),
    onAskDelete: () => setConfirming(key),
    onDelete: () => void erase(row),
    onCancel: () => setConfirming(null),
  });

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <div className="mx-auto w-full max-w-3xl px-4 py-5">
        <Link to="/" className="toggle">
          <ArrowLeft aria-hidden="true" className="size-5" />
          {t.back}
        </Link>
        <h1 className="mt-4 text-4xl leading-none font-extrabold">{t.voices}</h1>
        <p className="mt-2 text-lg font-bold" aria-live="polite">
          {status === "loading"
            ? t.loading
            : status === "error"
              ? t.loadError
              : t.summary(totalDone, total)}
        </p>

        <section className="voices-panel mt-5" aria-labelledby="link-title">
          <h2 id="link-title" className="text-2xl font-extrabold">
            {t.inviteTitle}
          </h2>
          {code ? (
            <>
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
              <button
                type="button"
                className="mt-2 text-base font-bold underline"
                onClick={forgetCode}
              >
                {t.changeCode}
              </button>
            </>
          ) : (
            <form onSubmit={(e) => void submitCode(e)} className="mt-1">
              <p className="text-lg leading-snug font-medium">{t.codeIntro}</p>
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
                <input
                  type="password"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  aria-label={t.code}
                  placeholder={t.code}
                  autoComplete="off"
                  maxLength={200}
                  className="voices-input"
                />
                <button type="submit" className="voices-action px-5">
                  {t.validate}
                </button>
              </div>
              <p role="status" className="mt-2 min-h-6 text-base font-bold">
                {codeNote}
              </p>
            </form>
          )}
        </section>

        {code ? (
          <>
            <AddWordsPanel
              t={t}
              lang={settings.lang}
              code={code}
              custom={custom}
              reload={reloadCards}
              onBadCode={forgetCode}
            />
            <FamilyPanel t={t} code={code} names={names} family={family} onBadCode={forgetCode} />
            <div ref={notifyRef}>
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
          </>
        ) : null}

        <section className="voices-panel mt-3" aria-labelledby="which-title">
          <h2 id="which-title" className="text-2xl font-extrabold">
            {t.whichVoice}
          </h2>
          <p className="mt-1 text-lg leading-snug font-medium">{t.whichVoiceText}</p>
          <div role="group" aria-labelledby="which-title" className="mt-3 flex flex-wrap gap-2.5">
            {[ALL_VOICES, ...names].map((name) => (
              <button
                key={name}
                type="button"
                className="voices-choice"
                aria-pressed={choice === name}
                onClick={() => update({ voice: name })}
              >
                {name === ALL_VOICES ? t.allVoices : name}
              </button>
            ))}
          </div>
        </section>

        {note ? (
          <p
            role="alert"
            className="mt-4 rounded-2xl bg-paper px-4 py-3 text-base font-bold text-ink"
          >
            {note}
          </p>
        ) : null}

        <h2 className="mt-6 text-2xl font-extrabold">{t.byPerson}</h2>
        {names.length === 0 && status === "ready" ? (
          <p className="mt-2 text-lg font-medium">{t.nobodyYet}</p>
        ) : null}
        <ul className="mt-3 space-y-3">
          {names.map((name) => {
            const theirs = new Map(
              rows.filter((row) => row.recorder_name === name).map((row) => [row.card_id, row]),
            );
            const count = cards.filter((card) => theirs.has(card.id)).length;
            const toNudge = code ? missingFor(name) : 0;
            return (
              <li key={name}>
                <details className="voices-panel">
                  <summary className="voices-summary">
                    <span
                      className={`min-w-0 text-xl font-extrabold ${toNudge > 0 ? "" : "col-span-2"}`}
                    >
                      {t.progress(name, count, total)}
                    </span>
                    {toNudge > 0 ? (
                      <button
                        type="button"
                        className="voices-pill"
                        onClick={(e) => {
                          e.preventDefault();
                          setPerson(name);
                          notifyRef.current?.scrollIntoView({ block: "start" });
                        }}
                      >
                        {t.nudge}
                      </button>
                    ) : null}
                    <span className="recorder-progress col-span-2" aria-hidden="true">
                      <span style={{ width: `${(count / Math.max(total, 1)) * 100}%` }} />
                    </span>
                  </summary>
                  <ul className="mt-3 divide-y divide-ink/15">
                    {cards.map((card) => {
                      const row = theirs.get(card.id);
                      if (!row) return null;
                      return (
                        <VoiceRow
                          key={card.id}
                          heading={card.title}
                          headingLang="tr"
                          {...rowProps(`person:${name}:${card.id}`, row, card.title)}
                        />
                      );
                    })}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>

        <h2 className="mt-6 text-2xl font-extrabold">{t.byCard}</h2>
        <ul className="mt-3 space-y-3">
          {groups.map(({ category, cards: list }) => {
            const count = list.filter((c) => voices.has(c.id)).length;
            return (
              <li key={category.id}>
                <details className="voices-panel">
                  <summary className="voices-summary">
                    <span lang="tr" className="min-w-0 text-xl font-extrabold">
                      {category.tr}
                    </span>
                    <span className="shrink-0 text-lg font-bold">
                      {t.count(count, list.length)}
                    </span>
                    <span className="recorder-progress col-span-2" aria-hidden="true">
                      <span style={{ width: `${(count / Math.max(list.length, 1)) * 100}%` }} />
                    </span>
                  </summary>
                  <ul className="mt-3 divide-y divide-ink/15">
                    {list.map((card) => {
                      const cardVoices = voices.get(card.id) ?? [];
                      return (
                        <li key={card.id} className="py-2">
                          <p className="flex flex-wrap items-baseline justify-between gap-x-3">
                            <span lang="tr" className="text-lg leading-tight font-bold">
                              {card.title}
                            </span>
                            <span className="text-sm font-medium opacity-75">
                              {t.voiceCount(cardVoices.length)}
                            </span>
                          </p>
                          {cardVoices.length > 0 ? (
                            <ul className="pl-3">
                              {cardVoices.map((row) => (
                                <VoiceRow
                                  key={row.recorder_name}
                                  heading={row.recorder_name}
                                  {...rowProps(
                                    `card:${card.id}:${row.recorder_name}`,
                                    row,
                                    card.title,
                                  )}
                                />
                              ))}
                            </ul>
                          ) : null}
                        </li>
                      );
                    })}
                  </ul>
                </details>
              </li>
            );
          })}
        </ul>

        {code ? <ActivityPanel t={t} code={code} onBadCode={forgetCode} /> : null}
      </div>
    </div>
  );
}
