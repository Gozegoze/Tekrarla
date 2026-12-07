import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { EyeOff, Eye, Pencil, RefreshCw } from "lucide-react";
import { CardArt } from "@/components/tekrarla/CardArt";
import {
  cardImageUrl,
  categoriesForAdding,
  cleanText,
  parseBulk,
  type CustomCard,
  type NewCard,
} from "@/lib/custom-cards";
import {
  addCustomCards,
  generateCardImage,
  setCustomCardHidden,
  updateCustomCard,
} from "@/lib/custom-cards.functions";
import { contentFor } from "@/lib/content";
import type { FamilySpace } from "@/lib/family-space";
import type { Lang, Text } from "@/lib/i18n";

type Props = {
  t: Text;
  lang: Lang;
  space: FamilySpace;
  code: string;
  custom: CustomCard[];
  reload: () => Promise<void>;
  /** The secret code stopped being the right one. */
  onBadCode: () => void;
};

const EMPTY: NewCard = { tr: "", fr: "", sound: "", emoji: "" };

/** Parent screen: add words without code, redraw their picture, edit or hide them. */
export function AddWordsPanel({ t, lang, space, code, custom, reload, onBadCode }: Props) {
  const french = space.learnLang === "fr";
  const categories = useMemo(() => contentFor(space.learnLang), [space.learnLang]);
  const add = useServerFn(addCustomCards);
  const draw = useServerFn(generateCardImage);
  const update = useServerFn(updateCustomCard);
  const setHidden = useServerFn(setCustomCardHidden);

  const options = useMemo(() => categoriesForAdding(categories), [categories]);
  const [categoryId, setCategoryId] = useState(options[0]?.id ?? "");
  const [form, setForm] = useState<NewCard>(EMPTY);
  const [bulk, setBulk] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  // Pictures being drawn, and those that could not be drawn.
  const [drawing, setDrawing] = useState<Set<string>>(new Set());
  const [failed, setFailed] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<(NewCard & { id: string }) | null>(null);

  const category = options.find((c) => c.id === categoryId);
  const mark = (set: React.Dispatch<React.SetStateAction<Set<string>>>, id: string, on: boolean) =>
    set((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });

  const failedCall = (reason: string) => {
    if (reason === "code") onBadCode();
    setNote(reason === "full" ? t.wordsFull : t.actionFailed);
  };

  const drawOne = async (id: string) => {
    mark(setDrawing, id, true);
    mark(setFailed, id, false);
    try {
      const result = await draw({ data: { code, id } });
      if (!result.ok) {
        if (result.reason === "code") onBadCode();
        mark(setFailed, id, true);
      }
    } catch {
      mark(setFailed, id, true);
    }
    mark(setDrawing, id, false);
    await reload();
  };

  const submit = async (cards: NewCard[], skipped: number, done: () => void) => {
    if (!category || cards.length === 0) return setNote(skipped ? t.skipped(skipped) : t.missingWord);
    setBusy(true);
    setNote("");
    try {
      const result = await add({ data: { code, categoryId: category.id, cards } });
      if (!result.ok) return failedCall(result.reason);
      done();
      setNote([t.added(result.cards.length), skipped ? t.skipped(skipped) : ""].join(" ").trim());
      await reload();
      // One picture after the other: each takes a little while.
      for (const card of result.cards) await drawOne(card.id);
    } catch {
      setNote(t.actionFailed);
    } finally {
      setBusy(false);
    }
  };

  const addOne = (e: React.FormEvent) => {
    e.preventDefault();
    const card = { ...form, tr: cleanText(form.tr), fr: cleanText(form.fr) };
    void submit(card.tr && card.fr ? [card] : [], 0, () => setForm(EMPTY));
  };
  const addMany = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseBulk(bulk, "");
    void submit(parsed.cards, parsed.skipped, () => setBulk(""));
  };

  const saveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    try {
      const result = await update({ data: { code, ...editing } });
      if (!result.ok) return failedCall(result.reason);
      setEditing(null);
      setNote("");
      await reload();
    } catch {
      setNote(t.actionFailed);
    }
  };

  const toggleHidden = async (card: CustomCard) => {
    try {
      const result = await setHidden({ data: { code, id: card.id, hidden: !card.hidden } });
      if (!result.ok) return failedCall(result.reason);
      await reload();
    } catch {
      setNote(t.actionFailed);
    }
  };

  const field = (key: keyof NewCard, label: string, lang_?: string, placeholder?: string) => (
    <label className="voices-field">
      {label}
      <input
        value={form[key]}
        onChange={(e) => setForm((prev) => ({ ...prev, [key]: e.target.value }))}
        lang={lang_}
        placeholder={placeholder}
        maxLength={key === "emoji" ? 8 : 80}
        autoComplete="off"
        className="voices-input"
      />
    </label>
  );

  return (
    <section className="voices-panel mt-3" aria-labelledby="add-title">
      <h2 id="add-title" className="text-2xl font-extrabold">
        {t.addTitle}
      </h2>
      <p className="mt-1 text-lg leading-snug font-medium">{t.addIntro}</p>

      <label className="voices-field mt-3">
        {t.category}
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="voices-input"
        >
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.tr} ({lang === "tr" ? c.hintTr : c.fr})
            </option>
          ))}
        </select>
      </label>

      <form onSubmit={addOne} className="mt-3 grid gap-3 sm:grid-cols-2">
        {field("tr", t.turkish, space.learnLang)}
        {field("fr", t.french, french ? "tr" : "fr")}
        {field("sound", t.sound, space.learnLang, french ? "miaou miaou" : "miyav miyav")}
        {field("emoji", t.emoji, undefined, category?.emoji)}
        <button
          type="submit"
          disabled={busy}
          className="big-button big-button-accent sm:col-span-2"
        >
          {t.add}
        </button>
      </form>

      <form onSubmit={addMany} className="mt-5">
        <label className="voices-field">
          <span className="text-xl">{t.bulkTitle}</span>
          <span className="font-medium">{t.bulkHelp}</span>
          <textarea
            value={bulk}
            onChange={(e) => setBulk(e.target.value)}
            placeholder={
              french ? "avion | uçak\nagneau | kuzu | bêê bêê" : "uçak | avion\nkuzu | agneau | mee mee"
            }
            rows={4}
            className="voices-input voices-textarea"
          />
        </label>
        <button type="submit" disabled={busy} className="voices-pill mt-2 px-6">
          {t.add}
        </button>
      </form>

      <p role="status" className="mt-3 min-h-6 text-base font-bold">
        {note} {drawing.size > 0 ? t.drawingKeepOpen : ""}
      </p>

      <h3 className="mt-3 text-xl font-extrabold">{t.myWords}</h3>
      {custom.length === 0 ? <p className="mt-1 text-lg font-medium">{t.noWords}</p> : null}
      <ul className="mt-2 divide-y divide-ink/15">
        {[...custom].reverse().map((card) => {
          const cat = categories.find((c) => c.id === card.category_id);
          const isEditing = editing?.id === card.id;
          return (
            <li key={card.id} className="py-3" data-tone={card.category_id}>
              <div className="flex items-center gap-3">
                <span className="voices-thumb">
                  <CardArt
                    art={{
                      emoji: card.emoji || cat?.emoji || "⭐",
                      ...(card.image_path ? { imageUrl: cardImageUrl(card.image_path, space.slug) } : {}),
                    }}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span lang="tr" className="block text-lg leading-tight font-bold">
                    {card.tr}
                    {card.sound ? `, ${card.sound}` : ""}
                  </span>
                  <span className="block text-sm font-medium opacity-75">
                    {card.fr} · <span lang="tr">{cat?.tr}</span>
                    {card.hidden ? ` · ${t.hiddenTag}` : ""}
                  </span>
                  {drawing.has(card.id) ? (
                    <span className="block text-sm font-bold">{t.drawing}</span>
                  ) : failed.has(card.id) ? (
                    <span className="voices-fail block text-sm">{t.drawFailed}</span>
                  ) : null}
                </span>
              </div>
              {isEditing && editing ? (
                <form onSubmit={(e) => void saveEdit(e)} className="mt-2 grid gap-2 sm:grid-cols-2">
                  {(
                    [
                      ["tr", t.turkish],
                      ["fr", t.french],
                      ["sound", t.sound],
                      ["emoji", t.emoji],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} className="voices-field">
                      {label}
                      <input
                        value={editing[key]}
                        onChange={(e) => setEditing({ ...editing, [key]: e.target.value })}
                        maxLength={key === "emoji" ? 8 : 80}
                        className="voices-input"
                      />
                    </label>
                  ))}
                  <span className="flex gap-2 sm:col-span-2">
                    <button type="submit" className="voices-pill">
                      {t.save}
                    </button>
                    <button type="button" className="voices-pill" onClick={() => setEditing(null)}>
                      {t.cancel}
                    </button>
                  </span>
                </form>
              ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="voices-pill"
                    onClick={() =>
                      setEditing({
                        id: card.id,
                        tr: card.tr,
                        fr: card.fr,
                        sound: card.sound,
                        emoji: card.emoji,
                      })
                    }
                  >
                    <Pencil aria-hidden="true" className="size-4" />
                    {t.edit}
                  </button>
                  <button
                    type="button"
                    className="voices-pill"
                    disabled={drawing.has(card.id)}
                    onClick={() => void drawOne(card.id)}
                  >
                    <RefreshCw aria-hidden="true" className="size-4" />
                    {t.redraw}
                  </button>
                  <button
                    type="button"
                    className="voices-pill"
                    onClick={() => void toggleHidden(card)}
                  >
                    {card.hidden ? (
                      <Eye aria-hidden="true" className="size-4" />
                    ) : (
                      <EyeOff aria-hidden="true" className="size-4" />
                    )}
                    {card.hidden ? t.show : t.hide}
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
