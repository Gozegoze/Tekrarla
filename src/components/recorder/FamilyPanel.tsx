import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDown, ArrowUp, Camera, Eye, EyeOff, Pencil, Play } from "lucide-react";
import { CardArt } from "@/components/tekrarla/CardArt";
import { playableRecording, type useFamily } from "@/hooks/use-family";
import {
  FAMILY_PHOTO_PX,
  cropSquare,
  defaultIntro,
  familyVoices,
  introSentence,
  movedOrder,
  type FamilyCard,
} from "@/lib/family";
import {
  reorderFamilyCards,
  saveFamilyCard,
  setFamilyCardHidden,
} from "@/lib/family.functions";
import type { FamilySpace } from "@/lib/family-space";
import type { Text } from "@/lib/i18n";
import { sameName } from "@/lib/recordings";

type Props = {
  t: Text;
  code: string;
  space: FamilySpace;
  /** Everyone who already recorded something. */
  names: string[];
  family: ReturnType<typeof useFamily>;
  /** The secret code stopped being the right one. */
  onBadCode: () => void;
};

type Form = {
  id?: string;
  displayName: string;
  relationFr: string;
  recorderName: string;
  introTr: string;
  /** The sentence follows the name until the parent writes their own. */
  introTouched: boolean;
};
const EMPTY: Form = {
  displayName: "",
  relationFr: "",
  recorderName: "",
  introTr: "",
  introTouched: false,
};
const PREVIEW_PX = 480;

function toBase64(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let text = "";
  for (let i = 0; i < view.length; i += 0x8000) {
    text += String.fromCharCode(...view.subarray(i, i + 0x8000));
  }
  return btoa(text);
}
function canvasBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, 0.85));
}

/** Parent screen: real family members, their photo, and the sentence they record themselves. */
export function FamilyPanel({ t, code, space, names, family, onBadCode }: Props) {
  // The sentence proposed for a person, in the language the child learns.
  const intro = (displayName: string) =>
    defaultIntro(displayName, family.childName, space.learnLang);
  const save = useServerFn(saveFamilyCard);
  const setHidden = useServerFn(setFamilyCardHidden);
  const reorder = useServerFn(reorderFamilyCards);

  const [form, setForm] = useState<Form>(EMPTY);
  // The photo just chosen, and how it is cut: zoom, and where the square sits (0 to 1).
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const [spot, setSpot] = useState({ x: 0.5, y: 0.5 });
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  // A second tap while a card is being saved must not add it twice.
  const saving = useRef(false);

  const cards = [...family.cards].sort(
    (a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at),
  );
  const recorded = new Map(
    familyVoices(family.cards, family.rows).map((row) => [row.card_id, row]),
  );
  const editing = cards.find((card) => card.id === form.id);

  useEffect(() => {
    const canvas = previewRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !image) return;
    const { sx, sy, side } = cropSquare(image.naturalWidth, image.naturalHeight, zoom, spot.x, spot.y);
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, sx, sy, side, side, 0, 0, canvas.width, canvas.height);
  }, [image, zoom, spot]);
  useEffect(() => () => audioRef.current?.pause(), []);

  const clearPhoto = () => {
    setImage(null);
    setZoom(1);
    setSpot({ x: 0.5, y: 0.5 });
    if (fileRef.current) fileRef.current.value = "";
  };

  const choosePhoto = async (file: File | undefined) => {
    if (!file) return;
    const next = new Image();
    next.src = URL.createObjectURL(file);
    try {
      await next.decode();
      setImage(next);
      setZoom(1);
      setSpot({ x: 0.5, y: 0.5 });
      setNote("");
    } catch {
      setNote(t.photoFailed);
    }
  };

  /** Dragging the preview moves the photo under the round window. */
  const onDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const from = drag.current;
    if (!from || !image) return;
    const shown = e.currentTarget.clientWidth || PREVIEW_PX;
    const { side } = cropSquare(image.naturalWidth, image.naturalHeight, zoom);
    const moved = (delta: number, length: number) =>
      length > side ? (delta * side) / shown / (length - side) : 0;
    const dx = moved(e.clientX - from.x, image.naturalWidth);
    const dy = moved(e.clientY - from.y, image.naturalHeight);
    drag.current = { x: e.clientX, y: e.clientY };
    const clamp = (value: number) => Math.min(1, Math.max(0, value));
    setSpot((prev) => ({ x: clamp(prev.x - dx), y: clamp(prev.y - dy) }));
  };

  /** The chosen photo cut to a square of 800 px at most: webp, or jpeg where webp cannot be made. */
  const photoBytes = async (): Promise<string | undefined> => {
    if (!image) return undefined;
    const { sx, sy, side } = cropSquare(image.naturalWidth, image.naturalHeight, zoom, spot.x, spot.y);
    const size = Math.max(1, Math.min(FAMILY_PHOTO_PX, Math.round(side)));
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    canvas.getContext("2d")?.drawImage(image, sx, sy, side, side, 0, 0, size, size);
    let blob = await canvasBlob(canvas, "image/webp");
    if (blob?.type !== "image/webp") blob = await canvasBlob(canvas, "image/jpeg");
    if (!blob) throw new Error("photo");
    return toBase64(await blob.arrayBuffer());
  };

  const failedCall = (reason: string) => {
    if (reason === "code") onBadCode();
    setNote(reason === "photo" ? t.photoFailed : t.actionFailed);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const displayName = form.displayName.trim();
    if (!displayName) return setNote(t.missingName);
    if (saving.current) return;
    saving.current = true;
    setBusy(true);
    setNote("");
    try {
      const photo = await photoBytes();
      const result = await save({
        data: {
          code,
          ...(form.id ? { id: form.id } : {}),
          displayName,
          relationFr: form.relationFr,
          introTr: form.introTr.trim() || intro(displayName),
          recorderName: form.recorderName,
          ...(photo ? { photo } : {}),
        },
      });
      if (!result.ok) return failedCall(result.reason);
      setNote(form.id ? t.cardSaved : t.cardAdded);
      // Ready for the next person at once.
      setForm(EMPTY);
      clearPhoto();
      await family.reload();
    } catch {
      setNote(t.actionFailed);
    } finally {
      saving.current = false;
      setBusy(false);
    }
  };

  const change = async (work: () => Promise<{ ok: boolean; reason?: string }>) => {
    try {
      const result = await work();
      if (!result.ok) return failedCall(result.reason ?? "");
      setNote("");
      await family.reload();
    } catch {
      setNote(t.actionFailed);
    }
  };
  const move = (card: FamilyCard, by: -1 | 1) =>
    change(() =>
      reorder({
        data: {
          code,
          ids: movedOrder(
            cards.map((c) => c.id),
            card.id,
            by,
          ),
        },
      }),
    );

  const edit = (card: FamilyCard) => {
    clearPhoto();
    setNote("");
    setForm({
      id: card.id,
      displayName: card.display_name,
      relationFr: card.relation_fr,
      recorderName: card.recorder_name,
      introTr: introSentence(card, family.childName, space.learnLang),
      introTouched: true,
    });
    formRef.current?.scrollIntoView({ block: "start" });
  };

  const listen = async (filePath: string) => {
    const url = await playableRecording(filePath, space.slug);
    if (!url) return setNote(t.cannotPlay);
    const audio = (audioRef.current ??= new Audio());
    audio.src = url;
    void audio.play().catch(() => setNote(t.cannotPlay));
  };

  const currentPhoto = editing?.photo_path ? family.photos[editing.photo_path] : undefined;

  return (
    <section className="voices-panel mt-3" aria-labelledby="family-title" data-tone="ailem">
      <h2 id="family-title" className="text-2xl font-extrabold">
        {t.familyTitle}
      </h2>
      <p className="mt-1 text-lg leading-snug font-medium">{t.familyIntro}</p>

      <form ref={formRef} onSubmit={(e) => void submit(e)} className="mt-3 grid gap-3 sm:grid-cols-2">
        <div className="flex flex-col items-center gap-2 sm:col-span-2">
          {image ? (
            <>
              <div
                className="family-crop"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  drag.current = { x: e.clientX, y: e.clientY };
                }}
                onPointerMove={onDrag}
                onPointerUp={() => (drag.current = null)}
                onPointerCancel={() => (drag.current = null)}
              >
                <canvas ref={previewRef} width={PREVIEW_PX} height={PREVIEW_PX} />
              </div>
              <p className="text-base font-medium">{t.cropHelp}</p>
              <label className="voices-field w-full">
                {t.zoom}
                <input
                  type="range"
                  min={1}
                  max={4}
                  step={0.05}
                  value={zoom}
                  onChange={(e) => setZoom(Number(e.target.value))}
                  className="family-range"
                />
              </label>
            </>
          ) : currentPhoto ? (
            <img src={currentPhoto} alt="" className="family-crop" />
          ) : null}
          <label className="voices-pill cursor-pointer">
            <Camera aria-hidden="true" className="size-5" />
            {t.choosePhoto}
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              aria-label={t.photo}
              className="sr-only"
              onChange={(e) => void choosePhoto(e.target.files?.[0])}
            />
          </label>
        </div>

        <label className="voices-field">
          {t.displayName}
          <input
            value={form.displayName}
            onChange={(e) => {
              const displayName = e.target.value;
              setForm((prev) => ({
                ...prev,
                displayName,
                introTr: prev.introTouched ? prev.introTr : displayName.trim() ? intro(displayName) : "",
              }));
            }}
            lang="tr"
            placeholder={space.learnLang === "fr" ? "Mamie" : "Ayşe abla"}
            maxLength={80}
            autoComplete="off"
            className="voices-input"
          />
        </label>
        <label className="voices-field">
          {t.relation}
          <input
            value={form.relationFr}
            onChange={(e) => setForm((prev) => ({ ...prev, relationFr: e.target.value }))}
            lang="fr"
            placeholder="cousine de maman"
            maxLength={80}
            autoComplete="off"
            className="voices-input"
          />
        </label>
        <div className="sm:col-span-2">
          <label className="voices-field">
            {t.contributor}
            <input
              value={form.recorderName}
              onChange={(e) => setForm((prev) => ({ ...prev, recorderName: e.target.value }))}
              lang="tr"
              placeholder="Ayşe"
              maxLength={40}
              autoComplete="off"
              className="voices-input"
            />
          </label>
          {names.length > 0 ? (
            <div role="group" aria-label={t.contributor} className="mt-2 flex flex-wrap gap-2">
              {names.map((name) => (
                <button
                  key={name}
                  type="button"
                  className="voices-choice"
                  aria-pressed={sameName(name, form.recorderName)}
                  onClick={() => setForm((prev) => ({ ...prev, recorderName: name }))}
                >
                  {name}
                </button>
              ))}
            </div>
          ) : null}
          <p className="mt-1 text-sm font-medium opacity-75">{t.contributorHelp}</p>
        </div>
        <label className="voices-field sm:col-span-2">
          {t.introLabel}
          <input
            value={form.introTr}
            onChange={(e) =>
              setForm((prev) => ({ ...prev, introTr: e.target.value, introTouched: true }))
            }
            lang="tr"
            placeholder={intro(space.learnLang === "fr" ? "Mamie" : "Ayşe abla")}
            maxLength={80}
            autoComplete="off"
            className="voices-input"
          />
        </label>
        <span className="flex flex-wrap gap-2 sm:col-span-2">
          <button type="submit" disabled={busy} className="big-button big-button-accent flex-1">
            {form.id ? t.save : t.addCard}
          </button>
          {form.id ? (
            <button
              type="button"
              className="voices-pill"
              onClick={() => {
                setForm(EMPTY);
                clearPhoto();
              }}
            >
              {t.cancel}
            </button>
          ) : null}
        </span>
      </form>

      <p role="status" className="mt-3 min-h-6 text-base font-bold">
        {note}
      </p>

      <h3 className="mt-3 text-xl font-extrabold">{t.familyCards}</h3>
      {cards.length === 0 && family.status !== "loading" ? (
        <p className="mt-1 text-lg font-medium">{t.noFamily}</p>
      ) : null}
      <ul className="mt-2 divide-y divide-ink/15">
        {cards.map((card, i) => {
          const url = card.photo_path ? family.photos[card.photo_path] : undefined;
          const voice = recorded.get(card.id);
          return (
            <li key={card.id} className="py-3">
              <div className="flex items-center gap-3">
                <span className="voices-thumb">
                  <CardArt art={{ emoji: "🙂", photo: true, ...(url ? { imageUrl: url } : {}) }} />
                </span>
                <span className="min-w-0 flex-1">
                  <span lang="tr" className="block text-lg leading-tight font-bold">
                    {card.display_name}
                  </span>
                  <span className="block text-sm font-medium opacity-75">
                    {[
                      card.relation_fr,
                      card.recorder_name,
                      card.photo_path ? "" : t.noPhoto,
                      card.hidden ? t.hiddenTag : "",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                  <span lang="tr" className="block text-sm font-medium">
                    {introSentence(card, family.childName, space.learnLang)}
                  </span>
                  <span className="block text-sm font-bold">
                    {voice ? t.ownVoice : t.noOwnVoice}
                  </span>
                </span>
                {voice ? (
                  <button
                    type="button"
                    className="voices-action"
                    aria-label={t.listenIntro(card.display_name)}
                    onClick={() => void listen(voice.file_path)}
                  >
                    <Play aria-hidden="true" className="size-5" />
                  </button>
                ) : null}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  className="voices-pill"
                  aria-label={`${t.moveUp} ${card.display_name}`}
                  disabled={i === 0}
                  onClick={() => void move(card, -1)}
                >
                  <ArrowUp aria-hidden="true" className="size-4" />
                </button>
                <button
                  type="button"
                  className="voices-pill"
                  aria-label={`${t.moveDown} ${card.display_name}`}
                  disabled={i === cards.length - 1}
                  onClick={() => void move(card, 1)}
                >
                  <ArrowDown aria-hidden="true" className="size-4" />
                </button>
                <button type="button" className="voices-pill" onClick={() => edit(card)}>
                  <Pencil aria-hidden="true" className="size-4" />
                  {t.edit}
                </button>
                <button
                  type="button"
                  className="voices-pill"
                  onClick={() =>
                    void change(() =>
                      setHidden({ data: { code, id: card.id, hidden: !card.hidden } }),
                    )
                  }
                >
                  {card.hidden ? (
                    <Eye aria-hidden="true" className="size-4" />
                  ) : (
                    <EyeOff aria-hidden="true" className="size-4" />
                  )}
                  {card.hidden ? t.show : t.hide}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
