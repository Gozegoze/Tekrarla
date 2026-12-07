import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Play, Trash2 } from "lucide-react";
import type { Text } from "@/lib/i18n";
import { deleteRecording } from "@/lib/recordings.functions";
import { ALL_VOICES, recordingUrl, type RecordingRow } from "@/lib/recordings";
import { AddSoundPanel } from "./AddSoundPanel";
import { useParentSpace } from "./context";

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

/** "Voix": which voice plays, adding a sound for someone, progress per person, voices per card. */
export function VoicesTab() {
  const {
    t,
    code,
    forgetCode,
    settings,
    update,
    recordings,
    groups,
    cards,
    missingFor,
    setPerson,
    space,
  } = useParentSpace();
  const { rows, voices, names, status, reload } = recordings;
  const remove = useServerFn(deleteRecording);
  const navigate = useNavigate();
  const { slug } = space;
  const [confirming, setConfirming] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => () => audioRef.current?.pause(), []);

  const total = cards.length;
  const totalDone = cards.filter((c) => voices.has(c.id)).length;
  // The chosen voice, as long as that person still has recordings.
  const choice = names.includes(settings.voice) ? settings.voice : ALL_VOICES;

  const play = (filePath: string) => {
    const audio = (audioRef.current ??= new Audio());
    audio.src = recordingUrl(filePath, slug);
    void audio.play().catch(() => setNote(t.cannotPlay));
  };

  const erase = async (row: RecordingRow) => {
    try {
      const result = await remove({
        data: { code, cardId: row.card_id, name: row.recorder_name },
      });
      setNote("");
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
    <div className="parent-tab">
      <p className="text-lg font-bold" aria-live="polite">
        {status === "loading"
          ? t.loading
          : status === "error"
            ? t.loadError
            : t.summary(totalDone, total)}
      </p>

      <section className="voices-panel" aria-labelledby="which-title">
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

      <AddSoundPanel />

      {note ? (
        <p role="alert" className="rounded-2xl bg-paper px-4 py-3 text-base font-bold text-ink">
          {note}
        </p>
      ) : null}

      <h2 className="pt-3 text-2xl font-extrabold">{t.byPerson}</h2>
      {names.length === 0 && status === "ready" ? (
        <p className="text-lg font-medium">{t.nobodyYet}</p>
      ) : null}
      <ul className="space-y-3">
        {names.map((name) => {
          const theirs = new Map(
            rows.filter((row) => row.recorder_name === name).map((row) => [row.card_id, row]),
          );
          const count = cards.filter((card) => theirs.has(card.id)).length;
          const toNudge = missingFor(name);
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
                        void (slug
                          ? navigate({
                              to: "/f/$slug/voix/inviter",
                              params: { slug },
                              hash: "notify-title",
                            })
                          : navigate({ to: "/voix/inviter", hash: "notify-title" }));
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

      <h2 className="pt-3 text-2xl font-extrabold">{t.byCard}</h2>
      <ul className="space-y-3">
        {groups.map(({ category, cards: list }) => {
          const count = list.filter((c) => voices.has(c.id)).length;
          return (
            <li key={category.id}>
              <details className="voices-panel">
                <summary className="voices-summary">
                  <span lang="tr" className="min-w-0 text-xl font-extrabold">
                    {category.tr}
                  </span>
                  <span className="shrink-0 text-lg font-bold">{t.count(count, list.length)}</span>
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
    </div>
  );
}
