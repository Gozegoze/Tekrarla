import { useCallback, useEffect, useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LockKeyhole, ListOrdered, Lock, Repeat2, Shuffle, Turtle } from "lucide-react";
import { DEFAULT_CATEGORY_ID, PARENT_TIPS, PARENT_TIPS_TR } from "@/data/words";
import { useSettings } from "@/hooks/use-settings";
import { useCardPlayer } from "@/hooks/use-card-player";
import { useCards } from "@/hooks/use-cards";
import { useRecordings } from "@/hooks/use-recordings";
import { useFamily } from "@/hooks/use-family";
import { familyCategory, familyVoices, withFamily } from "@/lib/family";
import { voicesByCard } from "@/lib/recordings";
import { useDocumentLang } from "@/hooks/use-document-lang";
import { LANGS, TEXT } from "@/lib/i18n";
import { frameParts, wordParts } from "@/lib/cards";
import { FrameBar } from "@/components/tekrarla/FrameBar";
import { CategoryBar } from "@/components/tekrarla/CategoryBar";
import { ChildLockButton } from "@/components/tekrarla/ChildLockButton";
import { RandomOverlay, type ViewCard } from "@/components/tekrarla/RandomOverlay";
import { FrameCard, WordCard } from "@/components/tekrarla/WordCard";

const TITLE = "Tekrarla ! Imagier sonore turc pour les tout-petits";
const DESCRIPTION =
  "Touche une image, écoute le mot en turc, répète. Un imagier sonore pour apprendre le turc à deux ans, avec un parent.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Toggle({
  label,
  pressed,
  onChange,
  icon,
}: {
  label: string;
  pressed: boolean;
  onChange: (next: boolean) => void;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={() => onChange(!pressed)}
      className="toggle"
    >
      {icon}
      {label}
    </button>
  );
}

function Index() {
  const { settings, update } = useSettings();
  const [childMode, setChildMode] = useState(false);
  const { rows } = useRecordings();
  // Real family members: only on a device that entered the secret code once.
  const family = useFamily();
  const voices = useMemo(
    () => voicesByCard([...rows, ...familyVoices(family.cards, family.rows)]),
    [rows, family.cards, family.rows],
  );
  const { voiceName, voiceStatus, speakingId, lastVoice, play, preload, stop } = useCardPlayer({
    slow: settings.slow,
    twice: settings.twice,
    voices,
    choice: settings.voice,
  });
  const lang = settings.lang;
  const t = TEXT[lang];
  useDocumentLang(lang);

  // The categories of the data file, with the words added from the parent screen at their end.
  const { categories: wordCategories } = useCards();
  const categories = useMemo(
    () => withFamily(wordCategories, familyCategory(family.cards, family.photos)),
    [wordCategories, family.cards, family.photos],
  );
  const category =
    categories.find((c) => c.id === settings.category) ??
    categories.find((c) => c.id === DEFAULT_CATEGORY_ID) ??
    categories[0];

  const closeRandom = useCallback(() => {
    stop();
    update({ random: false });
  }, [stop, update]);

  const frames = category?.frames;
  const frame = frames?.find((f) => f.id === settings.frame) ?? frames?.[0];
  const wordThenSentence = settings.wordThenSentence;

  // The cards on screen: the words of the category, or the nouns of the chosen sentence frame.
  const cards = useMemo<ViewCard[]>(() => {
    if (!category) return [];
    if (frame) {
      return frame.items.map((item) => ({
        cardId: item.id,
        parts: frameParts(frame, item, wordThenSentence),
        render: (state) => <FrameCard frame={frame} item={item} {...state} />,
      }));
    }
    return category.words.map((word) => ({
      cardId: word.id,
      parts: wordParts(word),
      render: (state) => <WordCard word={word} phrase={category.phrases ?? false} {...state} />,
    }));
  }, [category, frame, wordThenSentence]);

  useEffect(() => {
    preload(cards.map((card) => card.cardId));
  }, [cards, preload]);

  const speak = useCallback((id: string, card: ViewCard) => play(id, card), [play]);
  const isRecorded = useCallback((cardId: string) => voices.has(cardId), [voices]);
  // Parent info only: whose voice the card just played. Never shown in child mode.
  const voiceLabel = useCallback(
    (id: string) => (!childMode && lastVoice?.id === id ? lastVoice.name : undefined),
    [childMode, lastVoice],
  );

  if (!category) return null;
  const listKey = frame ? `${category.id}:${frame.id}` : category.id;

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      {childMode ? (
        <h1 className="sr-only">Tekrarla !</h1>
      ) : (
        <>
          <header className="mx-auto w-full max-w-6xl px-4 pt-5 pb-1">
            <h1 lang="tr" className="text-4xl leading-none font-extrabold sm:text-5xl">
              Tekrarla !
            </h1>
            <p className="mt-1 text-lg font-bold">{t.tagline}</p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Toggle
                label={t.slow}
                pressed={settings.slow}
                onChange={(slow) => update({ slow })}
                icon={<Turtle aria-hidden="true" className="size-5" />}
              />
              <Toggle
                label={t.twice}
                pressed={settings.twice}
                onChange={(twice) => update({ twice })}
                icon={<Repeat2 aria-hidden="true" className="size-5" />}
              />
              <Toggle
                label={t.random}
                pressed={settings.random}
                onChange={(random) => update({ random })}
                icon={<Shuffle aria-hidden="true" className="size-5" />}
              />
              {frame ? (
                <Toggle
                  label={t.wordThenSentence}
                  pressed={settings.wordThenSentence}
                  onChange={(next) => update({ wordThenSentence: next })}
                  icon={<ListOrdered aria-hidden="true" className="size-5" />}
                />
              ) : null}
              <Link to="/voix" className="toggle" onClick={stop}>
                <LockKeyhole aria-hidden="true" className="size-5" />
                {t.voices}
              </Link>
              <button
                type="button"
                className="toggle"
                onClick={() => {
                  stop();
                  setChildMode(true);
                }}
              >
                <Lock aria-hidden="true" className="size-5" />
                {t.childMode}
              </button>
              <div role="group" aria-label={t.language} className="lang-switch">
                {LANGS.map((code) => (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={lang === code}
                    lang={code}
                    onClick={() => update({ lang: code })}
                  >
                    {code.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
            <div aria-live="polite" className="mt-3 min-h-6 text-sm font-medium">
              {voiceStatus === "found" && voiceName ? <p>{t.voiceUsed(voiceName)}</p> : null}
              {voiceStatus === "missing" ? (
                <p className="rounded-2xl bg-paper px-4 py-3 text-base text-ink">{t.noVoice}</p>
              ) : null}
            </div>
          </header>
          <CategoryBar
            categories={categories}
            lang={lang}
            label={t.categories}
            selected={category.id}
            onSelect={(id) => {
              stop();
              update({ category: id });
            }}
          />
        </>
      )}

      <main
        className={
          childMode
            ? "mx-auto w-full max-w-6xl flex-1 px-4 pt-16 pb-10"
            : "mx-auto w-full max-w-6xl flex-1 px-4 pt-2 pb-10"
        }
      >
        {childMode ? null : (
          <h2 className="mb-3 text-xl font-bold">
            <span lang="tr">{category.tr}</span>{" "}
            <span className="text-base font-medium">
              ({lang === "tr" ? category.hintTr : category.fr})
            </span>
          </h2>
        )}
        {frames && frame && !childMode ? (
          <FrameBar
            lang={lang}
            frames={frames}
            selected={frame.id}
            onSelect={(id) => {
              stop();
              update({ frame: id });
            }}
          />
        ) : null}
        <ul
          data-tone={category.id}
          data-frame={frame?.id}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-6 lg:grid-cols-4"
        >
          {cards.map((card, i) => {
            const id = `${listKey}:${i}`;
            return (
              <li key={card.cardId} className="flex">
                {card.render({
                  speaking: speakingId === id,
                  recorded: voices.has(card.cardId),
                  voiceLabel: voiceLabel(id),
                  eager: i < 6,
                  onSpeak: () => speak(id, card),
                })}
              </li>
            );
          })}
        </ul>
      </main>

      {childMode ? (
        <ChildLockButton
          label={t.holdToUnlock}
          holdingLabel={t.holding}
          onUnlock={() => setChildMode(false)}
        />
      ) : (
        <footer className="bg-band text-band-foreground">
          <section aria-labelledby="parent-tips" className="mx-auto max-w-3xl px-5 py-10">
            <h2 id="parent-tips" className="text-2xl font-extrabold">
              {t.forParent}
            </h2>
            <ul className="mt-4 space-y-3 text-lg leading-snug font-medium">
              {(lang === "tr" ? PARENT_TIPS_TR : PARENT_TIPS).map((tip) => (
                <li key={tip} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-2 size-3 shrink-0 rounded-full bg-accent"
                  />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </section>
        </footer>
      )}

      {settings.random && !childMode ? (
        <RandomOverlay
          listKey={listKey}
          tone={category.id}
          frame={frame?.id}
          cards={cards}
          speakingId={speakingId}
          recorded={isRecorded}
          voiceLabel={voiceLabel}
          closeLabel={t.close}
          title={t.random}
          speak={speak}
          onClose={closeRandom}
        />
      ) : null}
    </div>
  );
}
