import { useCallback, useEffect, useRef, useState } from "react";
import { Shuffle, X } from "lucide-react";
import { pickOtherIndex } from "@/lib/speech";
import type { CardState } from "./WordCard";

/** A card of the current list: how to draw it and what it says. */
export type ViewCard = {
  cardId: string;
  parts: readonly string[];
  render: (state: CardState) => React.ReactNode;
};

type Props = {
  /** Changes when the list changes (category or sentence frame). */
  listKey: string;
  /** The category colour, when every card shares one. */
  tone?: string | undefined;
  frame?: string | undefined;
  cards: ViewCard[];
  speakingId: string | null;
  recorded: (cardId: string) => boolean;
  /** Whose voice the card with this play id just used. */
  voiceLabel: (id: string) => string | undefined;
  closeLabel: string;
  title: string;
  speak: (id: string, card: ViewCard) => void;
  onClose: () => void;
};

const SWIPE_PX = 60;

/** "Au hasard": one giant card from the current list, spoken on its own. */
export function RandomOverlay({
  listKey,
  tone,
  frame,
  cards,
  speakingId,
  recorded,
  voiceLabel,
  closeLabel,
  title,
  speak,
  onClose,
}: Props) {
  const [index, setIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const startX = useRef<number | null>(null);
  const swiped = useRef(false);
  const speakRef = useRef(speak);
  speakRef.current = speak;

  const count = cards.length;
  const next = useCallback(() => {
    setIndex((prev) => pickOtherIndex(count, prev));
  }, [count]);

  useEffect(() => {
    setIndex(pickOtherIndex(count, null));
  }, [listKey, count]);

  const word = index === null ? undefined : cards[index];
  const id = `random:${listKey}:${index ?? ""}`;

  const cardId = word?.cardId;
  const wordRef = useRef(word);
  wordRef.current = word;
  useEffect(() => {
    if (cardId && wordRef.current) speakRef.current(id, wordRef.current);
  }, [id, cardId]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") next();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose, next]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      data-tone={tone}
      data-frame={frame}
      className="fixed inset-0 z-50 flex touch-pan-y flex-col items-center justify-center gap-6 overflow-y-auto bg-background p-5 outline-hidden"
      onPointerDown={(e) => {
        startX.current = e.clientX;
        swiped.current = false;
      }}
      onPointerUp={(e) => {
        if (startX.current !== null && Math.abs(e.clientX - startX.current) > SWIPE_PX) {
          swiped.current = true;
          next();
        }
        startX.current = null;
      }}
      onPointerCancel={() => {
        startX.current = null;
      }}
    >
      {word ? (
        <div key={id} className="contents">
          {word.render({
            speaking: speakingId === id,
            recorded: recorded(word.cardId),
            voiceLabel: voiceLabel(id),
            giant: true,
            eager: true,
            onSpeak: () => {
              // A swipe that ends on the card must not also count as a tap.
              if (swiped.current) {
                swiped.current = false;
                return;
              }
              speak(id, word);
            },
          })}
        </div>
      ) : null}
      <div className="flex w-full max-w-xl flex-wrap justify-center gap-4">
        <button type="button" onClick={next} className="big-button big-button-accent" lang="tr">
          <Shuffle aria-hidden="true" className="size-7" />
          Bir daha !
        </button>
        <button type="button" onClick={onClose} className="big-button">
          <X aria-hidden="true" className="size-7" />
          {closeLabel}
        </button>
      </div>
    </div>
  );
}
