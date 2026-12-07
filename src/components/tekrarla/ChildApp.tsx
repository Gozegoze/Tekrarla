import { useCallback, useEffect, useMemo } from "react";
import { ArrowLeft, ListOrdered, LockKeyhole, MessagesSquare, Repeat2, Shuffle, Turtle } from "lucide-react";
import { useSettings } from "@/hooks/use-settings";
import { useCardPlayer } from "@/hooks/use-card-player";
import { useCards } from "@/hooks/use-cards";
import { useRecordings } from "@/hooks/use-recordings";
import { useFamily } from "@/hooks/use-family";
import { familyCategory, familyVoices, withFamily } from "@/lib/family";
import { voicesByCard } from "@/lib/recordings";
import { useDocumentLang } from "@/hooks/use-document-lang";
import { LANGS, textFor } from "@/lib/i18n";
import { greeting, greetingName, parentTips } from "@/lib/content";
import { APP_NAME } from "@/lib/family-space";
import { useFamilySpace } from "@/hooks/use-family-space";
import { AppLink } from "@/components/AppLink";
import { frameParts, wordParts } from "@/lib/cards";
import { FrameBar } from "@/components/tekrarla/FrameBar";
import { CardArt } from "@/components/tekrarla/CardArt";
import { ChildLockButton } from "@/components/tekrarla/ChildLockButton";
import { RandomOverlay, type ViewCard } from "@/components/tekrarla/RandomOverlay";
import { FrameCard, WordCard } from "@/components/tekrarla/WordCard";

const AVATAR = { image: "bebek", emoji: "👶" };

/** One of the round mode buttons of the home header. */
function ModeSquare({ hue, children }: { hue: string; children: React.ReactNode }) {
  return (
    <span className="mode-square" style={{ "--hue": `var(--hue-${hue})` } as React.CSSProperties}>
      {children}
    </span>
  );
}

/** The child's app: the category tiles, or the cards of the open category `c`. */
export function ChildApp({ c }: { c?: string | undefined }) {
  const { slug, learnLang } = useFamilySpace();
  const hello = greeting(learnLang);
  const { settings, update, loaded } = useSettings();
  const childMode = settings.childMode;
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
  const t = textFor(lang, learnLang);
  useDocumentLang(lang);

  // The categories of the data file, with the words added from the parent screen at their end.
  const { categories: wordCategories } = useCards();
  const categories = useMemo(
    () => withFamily(wordCategories, familyCategory(family.cards, family.photos, learnLang)),
    [wordCategories, family.cards, family.photos, learnLang],
  );
  // The open category, or none: the home with its tiles.
  const category = c ? categories.find((item) => item.id === c) : undefined;
  const phraseGame = categories.find((item) => item.frames);

  const closeRandom = useCallback(() => {
    stop();
    update({ random: false });
  }, [stop, update]);

  const frames = category?.frames;
  const frame = frames?.find((f) => f.id === settings.frame) ?? frames?.[0];
  const wordThenSentence = settings.wordThenSentence;

  // The cards in play: the words of the category, the nouns of the chosen sentence frame,
  // or on the home every word of every category (for "Au hasard").
  const cards = useMemo<ViewCard[]>(() => {
    if (!category) {
      return categories
        .filter((item) => !item.frames)
        .flatMap((item) =>
          item.words.map((word) => ({
            cardId: word.id,
            parts: wordParts(word, learnLang),
            render: (state) => (
              <span data-tone={item.id} className="contents">
                <WordCard word={word} phrase={item.phrases ?? false} {...state} />
              </span>
            ),
          })),
        );
    }
    if (frame) {
      return frame.items.map((item) => ({
        cardId: item.id,
        parts: frameParts(frame, item, wordThenSentence, learnLang),
        render: (state) => <FrameCard frame={frame} item={item} {...state} />,
      }));
    }
    return category.words.map((word) => ({
      cardId: word.id,
      parts: wordParts(word, learnLang),
      render: (state) => <WordCard word={word} phrase={category.phrases ?? false} {...state} />,
    }));
  }, [categories, category, frame, wordThenSentence, learnLang]);

  const open = category !== undefined;
  useEffect(() => {
    // Only the open category is fetched ahead: the home would mean every recording at once.
    if (open) preload(cards.map((card) => card.cardId));
  }, [open, cards, preload]);

  const speak = useCallback((id: string, card: ViewCard) => play(id, card), [play]);
  const isRecorded = useCallback((cardId: string) => voices.has(cardId), [voices]);
  // Parent info only: whose voice the card just played. Never shown in child mode.
  const voiceLabel = useCallback(
    (id: string) => (!childMode && lastVoice?.id === id ? lastVoice.name : undefined),
    [childMode, lastVoice],
  );

  const listKey = category ? (frame ? `${category.id}:${frame.id}` : category.id) : "home";
  const hint = (item: { fr: string; hintTr: string }) => (lang === "tr" ? item.hintTr : item.fr);

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <h1 className="sr-only">{APP_NAME[learnLang]}</h1>

      {category ? (
        <>
          <header className="mx-auto grid w-full max-w-6xl grid-cols-[52px_minmax(0,1fr)_auto] items-center gap-3 px-4 pt-4 pb-4">
            <AppLink
              page="home"
              className="back-button"
              aria-label={t.backToCategories}
              onClick={stop}
            >
              <ArrowLeft aria-hidden="true" className="size-7" />
            </AppLink>
            <div className="min-w-0 text-center">
              <h2
                lang={learnLang}
                className="text-[clamp(1.5rem,7.5vw,2rem)] leading-none font-extrabold text-balance"
              >
                {category.tr}
              </h2>
              <p className="mt-1 text-sm leading-tight font-bold text-muted-foreground">
                {hint(category)}
              </p>
            </div>
            {childMode ? (
              <span className="w-[52px]" />
            ) : (
              <button
                type="button"
                className="sun-button"
                aria-label={t.random}
                onClick={() => update({ random: true })}
              >
                <Shuffle aria-hidden="true" className="size-6" />
                <span className="hidden sm:inline">{t.random}</span>
              </button>
            )}
          </header>

          <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-10">
            {frames && frame && !childMode ? (
              <>
                <FrameBar
                  lang={lang}
                  learnLang={learnLang}
                  frames={frames}
                  selected={frame.id}
                  onSelect={(id) => {
                    stop();
                    update({ frame: id });
                  }}
                />
                <button
                  type="button"
                  aria-pressed={settings.wordThenSentence}
                  onClick={() => update({ wordThenSentence: !settings.wordThenSentence })}
                  className="toggle mb-5"
                >
                  <ListOrdered aria-hidden="true" className="size-5" />
                  {t.wordThenSentence}
                </button>
              </>
            ) : null}
            <ul
              data-tone={category.id}
              data-frame={frame?.id}
              className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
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
        </>
      ) : (
        <>
          <header className="app-header">
            <div className="mx-auto w-full max-w-3xl px-5 pt-3 pb-6">
              {loaded && !childMode ? (
                <div className="flex items-center justify-end gap-2">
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
                  <AppLink page="voix" className="header-icon" aria-label={t.voices} onClick={stop}>
                    <LockKeyhole aria-hidden="true" className="size-5" />
                  </AppLink>
                </div>
              ) : (
                <div className="h-11" />
              )}
              <div className="mt-1 flex min-w-0 items-center gap-3" lang={learnLang}>
                <span className="avatar">
                  <CardArt art={AVATAR} eager />
                </span>
                <div className="min-w-0">
                  <p className="text-[26px] leading-tight font-extrabold">
                    {hello.hello(greetingName(slug, settings.childName, family.childName))}
                  </p>
                  <p className="text-[15px] leading-snug font-medium">{hello.question}</p>
                </div>
              </div>
              {childMode ? null : (
                <div className="mt-5 grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    className="mode"
                    aria-pressed={settings.random}
                    onClick={() => update({ random: true })}
                  >
                    <ModeSquare hue="coral">
                      <Shuffle aria-hidden="true" className="size-8" />
                    </ModeSquare>
                    {t.random}
                  </button>
                  {phraseGame ? (
                    <AppLink page="home" c={phraseGame.id} className="mode" onClick={stop}>
                      <ModeSquare hue="purple">
                        <MessagesSquare aria-hidden="true" className="size-8" />
                      </ModeSquare>
                      {t.modePhrases}
                    </AppLink>
                  ) : null}
                  <button
                    type="button"
                    className="mode"
                    aria-pressed={settings.twice}
                    onClick={() => update({ twice: !settings.twice })}
                  >
                    <ModeSquare hue="green">
                      <Repeat2 aria-hidden="true" className="size-8" />
                    </ModeSquare>
                    {t.twice}
                  </button>
                  <button
                    type="button"
                    className="mode"
                    aria-pressed={settings.slow}
                    onClick={() => update({ slow: !settings.slow })}
                  >
                    <ModeSquare hue="blue">
                      <Turtle aria-hidden="true" className="size-8" />
                    </ModeSquare>
                    {t.slow}
                  </button>
                </div>
              )}
            </div>
          </header>

          <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-5 pb-10">
            {!childMode && voiceStatus === "missing" ? (
              <p className="mb-4 rounded-[20px] bg-card px-4 py-3 text-base font-medium text-card-foreground">
                {t.noVoice}
              </p>
            ) : null}
            <nav aria-label={t.categories}>
              <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-5">
                {categories.map((item) => (
                  <li key={item.id} className="flex">
                    <AppLink
                      page="home"
                      c={item.id}
                      data-tone={item.id}
                      className="cat-tile"
                      onClick={stop}
                    >
                      <span lang={learnLang} className="cat-tile-name">
                        {item.tr}
                      </span>
                      <span className="cat-tile-art">
                        <CardArt art={item} eager />
                      </span>
                      <span className="cat-tile-fr">{hint(item)}</span>
                    </AppLink>
                  </li>
                ))}
              </ul>
            </nav>

            {childMode ? null : (
              <section
                aria-labelledby="parent-tips"
                className="mt-8 rounded-[26px] bg-card px-5 py-6 text-card-foreground"
              >
                <h2 id="parent-tips" className="text-2xl font-extrabold">
                  {t.forParent}
                </h2>
                <ul className="mt-4 space-y-3 text-lg leading-snug font-medium">
                  {parentTips(learnLang, lang).map((tip) => (
                    <li key={tip} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="mt-2 size-3 shrink-0 rounded-full bg-accent"
                      />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
                <p aria-live="polite" className="mt-4 min-h-5 text-sm font-medium text-muted-foreground">
                  {voiceStatus === "found" && voiceName ? t.voiceUsed(voiceName) : ""}
                </p>
              </section>
            )}
          </main>
        </>
      )}

      {childMode ? (
        <ChildLockButton
          label={t.holdToUnlock}
          holdingLabel={t.holding}
          onUnlock={() => update({ childMode: false })}
        />
      ) : null}

      {settings.random && !childMode ? (
        <RandomOverlay
          listKey={listKey}
          tone={category?.id}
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
