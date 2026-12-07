import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, FileAudio, Play } from "lucide-react";
import { CardArt } from "@/components/tekrarla/CardArt";
import { decodeAudioFile } from "@/hooks/audio-file";
import {
  IMPORT_RATE,
  MAX_CLIP_SECONDS,
  MAX_IMPORT_BYTES,
  cutAndNormalise,
  hasVoice,
  moveHandle,
  splitOnSilence,
  voiceBounds,
  waveformPeaks,
  type Span,
} from "@/lib/audio-import";
import { matchCards, type CardArtData } from "@/lib/cards";
import { visibleFamily } from "@/lib/family";
import type { Text } from "@/lib/i18n";
import { uploadRecording, uploadRecordingAsText } from "@/lib/recordings.functions";
import { cleanName, encodeWav, sameName } from "@/lib/recordings";
import { toBase64, withTimeout } from "@/lib/send";
import { useParentSpace } from "./context";

const NEW_PERSON = "\u0000new";
const BARS = 140;

type Option = {
  id: string;
  title: string;
  fr: string;
  art: CardArtData;
  /** For a family card: the only person whose voice it plays. */
  owner?: string;
};

type PickerProps = {
  t: Text;
  options: Option[];
  value: string;
  onChange: (id: string) => void;
};

/**
 * Search field over every card. Once chosen: the card with its picture and a check, and
 * "Changer de carte". Nothing chosen yet: the field stands out and says what to do.
 */
function CardPicker({ t, options, value, onChange }: PickerProps) {
  const [query, setQuery] = useState("");
  const chosen = options.find((option) => option.id === value);
  const found = useMemo(() => matchCards(options, query).slice(0, 40), [options, query]);

  if (chosen) {
    return (
      <div data-testid="picked-card">
        <p className="picked-card">
          <span className="voices-thumb">
            <CardArt art={chosen.art} />
          </span>
          <span className="min-w-0">
            <span lang="tr" className="block text-xl leading-tight font-extrabold">
              {chosen.title}
            </span>
            <span className="block text-sm font-medium opacity-75">
              {chosen.fr}
              {chosen.owner !== undefined ? ` · ${t.familyTag}` : ""}
            </span>
          </span>
          <span className="picked-check" role="img" aria-label={t.cardChosen}>
            <Check aria-hidden="true" className="size-5" strokeWidth={3.5} />
          </span>
        </p>
        <button type="button" className="voices-pill mt-2" onClick={() => onChange("")}>
          {t.changeCard}
        </button>
      </div>
    );
  }
  return (
    <div className="picker-missing" data-testid="card-missing">
      <p className="mb-2 text-lg font-extrabold">{t.pickCardForSound}</p>
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        aria-label={t.searchCard}
        placeholder={t.searchCard}
        autoComplete="off"
        className="voices-input"
      />
      {query.trim() ? (
        found.length > 0 ? (
          <ul className="picker-list mt-2">
            {found.map((option) => (
              <li key={option.id} className="contents">
                <button
                  type="button"
                  className="picker-option"
                  onClick={() => {
                    onChange(option.id);
                    setQuery("");
                  }}
                >
                  <span lang="tr" className="min-w-0 text-lg leading-tight font-bold">
                    {option.title}
                  </span>
                  <span className="text-sm font-medium opacity-75">
                    {option.owner !== undefined ? t.familyTag : option.fr}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-base font-bold">{t.noCardFound}</p>
        )
      ) : null}
    </div>
  );
}

type WaveProps = {
  t: Text;
  peaks: number[];
  total: number;
  /** The parts that will be kept, in samples. */
  regions: Span[];
  /** With handles: the one region can be moved. */
  onMove?: (which: "start" | "end", to: number) => void;
};

/** The drawing of the file, the kept parts highlighted, and the two handles. */
function Waveform({ t, peaks, total, regions, onMove }: WaveProps) {
  const box = useRef<HTMLDivElement | null>(null);
  const percent = (sample: number) => `${(sample / Math.max(total, 1)) * 100}%`;
  const only = regions[0];

  const handle = (which: "start" | "end", at: number, label: string) => (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round((total / IMPORT_RATE) * 10) / 10}
      aria-valuenow={Math.round((at / IMPORT_RATE) * 10) / 10}
      aria-valuetext={t.seconds(at / IMPORT_RATE)}
      className="wave-handle"
      style={{ left: percent(at) }}
      onPointerDown={(e) => e.currentTarget.setPointerCapture(e.pointerId)}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId) || !box.current) return;
        const rect = box.current.getBoundingClientRect();
        onMove?.(which, ((e.clientX - rect.left) / Math.max(rect.width, 1)) * total);
      }}
      onKeyDown={(e) => {
        const step = IMPORT_RATE * (e.shiftKey ? 0.5 : 0.05);
        if (e.key === "ArrowLeft") onMove?.(which, at - step);
        else if (e.key === "ArrowRight") onMove?.(which, at + step);
        else return;
        e.preventDefault();
      }}
    />
  );

  return (
    <div ref={box} className="wave" data-testid="waveform">
      {regions.map((region) => (
        <span
          key={`${region.start}-${region.end}`}
          className="wave-region"
          style={{ left: percent(region.start), width: percent(region.end - region.start) }}
        />
      ))}
      {peaks.map((peak, i) => (
        <span key={i} className="wave-bar" style={{ height: `${Math.max(peak * 88, 2)}%` }} />
      ))}
      {onMove && only ? (
        <>
          {handle("start", only.start, t.trimStart)}
          {handle("end", only.end, t.trimEnd)}
        </>
      ) : null}
    </div>
  );
}

type Clip = Span & { cardId: string };

/** Parent space: store a voice note sent by a relative as that person's recording of a card. */
export function AddSoundPanel() {
  const { t, code, forgetCode, cards, family, people, recordings } = useParentSpace();
  const upload = useServerFn(uploadRecording);
  const uploadAsText = useServerFn(uploadRecordingAsText);
  const fileId = useId();

  const [person, setPerson] = useState("");
  const [newName, setNewName] = useState("");
  const [samples, setSamples] = useState<Float32Array | null>(null);
  const [problem, setProblem] = useState("");
  const [busy, setBusy] = useState<"" | "decoding" | "saving">("");
  const [span, setSpan] = useState<Span>({ start: 0, end: 0 });
  const [cardId, setCardId] = useState("");
  const [split, setSplit] = useState(false);
  const [clips, setClips] = useState<Clip[]>([]);
  const [done, setDone] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const urlRef = useRef("");

  useEffect(
    () => () => {
      audioRef.current?.pause();
      if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    },
    [],
  );

  // A typed name that is someone already known keeps that person's spelling.
  const typed = cleanName(newName);
  const who =
    person === NEW_PERSON ? (people.find((name) => sameName(name, typed)) ?? typed) : person;

  const options = useMemo<Option[]>(
    () => [
      ...visibleFamily(family.cards).map((card) => {
        const url = card.photo_path ? family.photos[card.photo_path] : undefined;
        return {
          id: card.id,
          title: card.display_name,
          fr: card.relation_fr,
          art: { emoji: "🙂", photo: true, ...(url ? { imageUrl: url } : {}) },
          owner: card.recorder_name,
        };
      }),
      ...cards.map((card) => ({ id: card.id, title: card.title, fr: card.fr, art: card.art })),
    ],
    [family.cards, family.photos, cards],
  );
  /** The family card that plays this person's voice, if they have one. */
  const ownCardOf = (name: string) =>
    name
      ? options.find((option) => option.owner !== undefined && sameName(option.owner, name))
      : undefined;
  /** Choosing who speaks chooses their family card too; it can still be changed. */
  const choosePerson = (next: string, typedName: string) => {
    setPerson(next);
    setNewName(typedName);
    const clean = cleanName(typedName);
    const name =
      next === NEW_PERSON ? (people.find((known) => sameName(known, clean)) ?? clean) : next;
    setCardId(ownCardOf(name)?.id ?? "");
  };
  const peaks = useMemo(() => (samples ? waveformPeaks(samples, BARS) : []), [samples]);

  const taken = (id: string) =>
    [...recordings.rows, ...family.rows].some(
      (row) => row.card_id === id && sameName(row.recorder_name, who),
    );
  /** What the parent should know about a chosen card, before saving. */
  const cardNote = (id: string) => {
    const option = options.find((o) => o.id === id);
    if (!option || !who) return "";
    if (option.owner !== undefined && !sameName(option.owner, who)) {
      return t.otherOwner(option.owner || "?");
    }
    return taken(id) ? t.replacesTake : "";
  };

  const openFile = async (file: File | undefined) => {
    if (!file) return;
    setDone("");
    setSamples(null);
    if (file.size > MAX_IMPORT_BYTES) return setProblem(t.fileTooBig);
    setProblem("");
    setBusy("decoding");
    try {
      const mono = await decodeAudioFile(file);
      if (!hasVoice(mono)) {
        setProblem(t.nothingHeard);
      } else {
        setSamples(mono);
        setSpan(voiceBounds(mono, IMPORT_RATE));
        setClips(splitOnSilence(mono, IMPORT_RATE).map((part) => ({ ...part, cardId: "" })));
      }
    } catch {
      setProblem(t.cannotDecode);
    }
    setBusy("");
  };

  const wav = (part: Span) =>
    samples ? encodeWav(cutAndNormalise(samples, part), IMPORT_RATE) : new ArrayBuffer(0);

  const play = (part: Span) => {
    if (urlRef.current) URL.revokeObjectURL(urlRef.current);
    urlRef.current = URL.createObjectURL(new Blob([wav(part)], { type: "audio/wav" }));
    const audio = (audioRef.current ??= new Audio());
    audio.src = urlRef.current;
    void audio.play().catch(() => setProblem(t.cannotPlay));
  };

  const seconds = (part: Span) => (part.end - part.start) / IMPORT_RATE;
  const toSave: Clip[] = split ? clips.filter((clip) => clip.cardId) : [{ ...span, cardId }];
  const tooLong = toSave.some((clip) => seconds(clip) > MAX_CLIP_SECONDS);
  const withoutCard = split ? clips.filter((clip) => !clip.cardId).length : 0;
  /** The one thing still to do before saving, in the order of the screen; "" when ready. */
  const missing = !who
    ? t.missingPerson
    : !samples
      ? t.missingFile
      : !toSave.some((clip) => clip.cardId)
        ? t.missingCard
        : tooLong
          ? t.missingTooLong(MAX_CLIP_SECONDS)
          : "";
  const ready = missing === "";

  /** Same path as a recording made on the recording page: as a file, or as text if that fails. */
  const sendOne = async (clip: Clip): Promise<"sent" | "code" | "failed"> => {
    const bytes = wav(clip);
    let result: Awaited<ReturnType<typeof upload>>;
    try {
      const form = new FormData();
      form.set("code", code);
      form.set("cardId", clip.cardId);
      form.set("name", who);
      form.set("byParent", "1");
      form.set("file", new File([bytes], "voix.wav", { type: "audio/wav" }));
      result = await withTimeout((signal) => upload({ data: form, signal }));
    } catch {
      try {
        result = await withTimeout((signal) =>
          uploadAsText({
            data: {
              code,
              cardId: clip.cardId,
              name: who,
              type: "audio/wav",
              byParent: true,
              audio: toBase64(bytes),
            },
            signal,
          }),
        );
      } catch {
        return "failed";
      }
    }
    if (result.ok) return "sent";
    return result.reason === "code" ? "code" : "failed";
  };

  const save = async () => {
    if (!ready || busy) return;
    setBusy("saving");
    setProblem("");
    setDone("");
    let sent = 0;
    const failed: Clip[] = [];
    for (const clip of toSave) {
      const outcome = await sendOne(clip);
      if (outcome === "code") {
        setBusy("");
        return forgetCode();
      }
      if (outcome === "sent") sent += 1;
      else failed.push(clip);
    }
    await Promise.all([recordings.reload(), family.reload()]);
    if (sent > 0) setDone(t.soundSaved(sent, who));
    if (failed.length > 0) {
      // What did not get through stays on screen, ready to be sent again.
      setProblem(t.soundFailed(failed.length));
      if (split) setClips((all) => all.map((c) => (failed.includes(c) ? c : { ...c, cardId: "" })));
    } else {
      setSamples(null);
      setCardId(ownCardOf(who)?.id ?? "");
      setClips([]);
      setSplit(false);
      // The person now exists in the list.
      if (person === NEW_PERSON) {
        setPerson(who);
        setNewName("");
      }
    }
    setBusy("");
  };

  return (
    <section id="ajouter-son" className="voices-panel" aria-labelledby="sound-title">
      <h2 id="sound-title" className="text-2xl font-extrabold">
        {t.addSoundTitle}
      </h2>
      <p className="mt-1 text-lg leading-snug font-medium">{t.addSoundIntro}</p>

      <label className="voices-field mt-3">
        {t.soundPerson}
        <select
          value={person}
          onChange={(e) => choosePerson(e.target.value, "")}
          className="voices-input"
        >
          <option value="">{t.choosePerson}</option>
          {people.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
          <option value={NEW_PERSON}>{t.newPerson}</option>
        </select>
      </label>
      {person === NEW_PERSON ? (
        <label className="voices-field mt-2">
          {t.newPersonName}
          <input
            value={newName}
            onChange={(e) => choosePerson(NEW_PERSON, e.target.value)}
            maxLength={40}
            autoComplete="off"
            className="voices-input"
          />
        </label>
      ) : null}

      <label htmlFor={fileId} className="voices-pill mt-4 cursor-pointer">
        <FileAudio aria-hidden="true" className="size-5" />
        {t.soundFile}
      </label>
      <input
        id={fileId}
        type="file"
        className="sr-only"
        accept="audio/*,video/mp4,video/quicktime,.opus,.ogg,.oga,.m4a,.aac,.mp3,.wav,.mp4,.amr,.3gp"
        onChange={(e) => {
          void openFile(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <p className="mt-1 text-sm font-medium opacity-75">{t.soundFileHelp}</p>

      <p role="status" className="mt-2 text-lg font-bold">
        {busy === "decoding" ? t.decoding : ""}
        {busy === "saving" ? t.savingSound : ""}
        {done}
      </p>
      {problem ? (
        <p role="alert" className="voices-fail mt-1 text-lg">
          {problem}
        </p>
      ) : null}

      {samples ? (
        <div className="mt-3">
          <Waveform
            t={t}
            peaks={peaks}
            total={samples.length}
            regions={split ? clips : [span]}
            {...(split
              ? {}
              : {
                  onMove: (which: "start" | "end", to: number) =>
                    setSpan((now) => moveHandle(now, which, to, samples.length, IMPORT_RATE)),
                })}
          />
          <label className="mt-3 flex min-h-11 items-center gap-2.5 text-lg font-bold">
            <input
              type="checkbox"
              checked={split}
              onChange={(e) => setSplit(e.target.checked)}
              className="size-6 accent-ink"
            />
            {t.splitWords}
          </label>

          {split ? (
            <>
              <p className="text-base leading-snug font-medium">{t.splitHelp}</p>
              {clips.length === 0 ? <p className="mt-2 text-lg font-bold">{t.noClips}</p> : null}
              <ol className="mt-2 divide-y divide-ink/15">
                {clips.map((clip, i) => (
                  <li key={`${clip.start}-${clip.end}`} className="py-3" data-testid="clip">
                    <p className="mb-2 flex items-center gap-3">
                      <button
                        type="button"
                        className="voices-action"
                        aria-label={`${t.playClip} ${i + 1}`}
                        onClick={() => play(clip)}
                      >
                        <Play aria-hidden="true" className="size-5" />
                      </button>
                      <span className="text-lg font-extrabold">{t.clip(i + 1)}</span>
                      <span className="text-sm font-medium opacity-75">
                        {t.seconds(seconds(clip))}
                      </span>
                    </p>
                    <CardPicker
                      t={t}
                      options={options}
                      value={clip.cardId}
                      onChange={(id) =>
                        setClips((all) => all.map((c, at) => (at === i ? { ...c, cardId: id } : c)))
                      }
                    />
                    {cardNote(clip.cardId) ? (
                      <p className="mt-1 text-sm font-bold">{cardNote(clip.cardId)}</p>
                    ) : null}
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <>
              <p className="text-base leading-snug font-medium">{t.trimHelp}</p>
              <p className="mt-2 flex items-center gap-3">
                <button type="button" className="voices-pill" onClick={() => play(span)}>
                  <Play aria-hidden="true" className="size-5" />
                  {t.playClip}
                </button>
                <span className="text-base font-bold">{t.seconds(seconds(span))}</span>
              </p>
            </>
          )}
        </div>
      ) : null}

      {samples && split ? null : (
        <>
          <h3 className="mt-4 mb-1 text-lg font-extrabold">{t.soundCard}</h3>
          <CardPicker t={t} options={options} value={cardId} onChange={setCardId} />
          {cardNote(cardId) ? <p className="mt-1 text-sm font-bold">{cardNote(cardId)}</p> : null}
        </>
      )}

      <button
        type="button"
        className="big-button big-button-accent sound-save mt-4 w-full"
        disabled={!ready || busy !== ""}
        onClick={() => void save()}
      >
        {t.saveSound(Math.max(toSave.length, 1))}
      </button>
      <p className="sound-missing" data-testid="sound-missing">
        {missing}
      </p>
      {samples && withoutCard > 0 ? (
        <p className="mt-1 text-center text-base font-bold" data-testid="clips-without-card">
          {t.clipsWithoutCard(withoutCard)}
        </p>
      ) : null}
    </section>
  );
}
