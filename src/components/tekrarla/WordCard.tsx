import { useRef } from "react";
import type { Frame, FrameItem, Word } from "@/data/words";
import { frameSentence, type CardArtData } from "@/lib/cards";
import { cn } from "@/lib/utils";
import { CardArt } from "./CardArt";

const BOUNCE: Keyframe[] = [
  { transform: "scale(1, 1)" },
  { transform: "scale(1.08, 0.86)", offset: 0.18 },
  { transform: "scale(0.94, 1.1)", offset: 0.42 },
  { transform: "scale(1.04, 0.97)", offset: 0.66 },
  { transform: "scale(0.99, 1.01)", offset: 0.84 },
  { transform: "scale(1, 1)" },
];

export type CardState = {
  speaking: boolean;
  /** The card plays a real recorded voice (a discreet dot, for the parent). */
  recorded?: boolean;
  /** Whose voice this card just played (a tiny label, for the parent only). */
  voiceLabel?: string | undefined;
  giant?: boolean;
  eager?: boolean;
  onSpeak: () => void;
};

type ShellProps = CardState & {
  art: CardArtData;
  label: string;
  children: React.ReactNode;
};

/** One big tappable card: the picture, then whatever text the card shows. */
function CardShell({
  art,
  label,
  speaking,
  recorded,
  voiceLabel,
  giant,
  eager,
  onSpeak,
  children,
}: ShellProps) {
  const ref = useRef<HTMLButtonElement>(null);

  const handleClick = () => {
    const el = ref.current;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (el && !calm && typeof el.animate === "function") {
      el.animate(BOUNCE, { duration: 560, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)" });
    }
    onSpeak();
  };

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleClick}
      aria-label={label}
      data-speaking={speaking ? "true" : undefined}
      className={cn("word-card", giant && "word-card-giant")}
    >
      {recorded ? <span aria-hidden="true" className="card-recorded-dot" /> : null}
      {voiceLabel ? (
        <span aria-hidden="true" className="card-voice-label">
          {voiceLabel}
        </span>
      ) : null}
      <CardArt art={art} eager={eager ?? false} />
      <span className="flex w-full flex-1 flex-col items-center justify-start">{children}</span>
    </button>
  );
}

/** Picture, Turkish word, French translation. */
export function WordCard({ word, phrase, ...state }: CardState & { word: Word; phrase?: boolean }) {
  return (
    <CardShell art={word} label={`${word.tr}, ${word.fr}`} {...state}>
      <span
        lang="tr"
        className={phrase ? "card-word card-word-phrase" : "card-word"}
        style={{ "--chars": Math.max(word.tr.length, 4) } as React.CSSProperties}
      >
        {word.tr}
      </span>
      {word.sound ? (
        <span lang="tr" className="card-sound">
          {word.sound}
        </span>
      ) : null}
      <span lang="fr" className="card-fr">
        {word.fr}
      </span>
    </CardShell>
  );
}

/** Phrase game: picture, the word with its ending in the frame's colour, the sentence, the French. */
export function FrameCard({
  frame,
  item,
  ...state
}: CardState & { frame: Frame; item: FrameItem }) {
  const sentence = frameSentence(frame, item);
  const chars = item.root.length + item.ending.length;
  return (
    <CardShell art={item} label={`${sentence}, ${item.fr}`} {...state}>
      <span
        lang="tr"
        className="card-word"
        style={{ "--chars": Math.max(chars + 2, 5) } as React.CSSProperties}
      >
        <span className="card-word-pill">
          {item.root}
          <span className="card-ending">{item.ending}</span>
        </span>
      </span>
      <span lang="tr" className="card-sentence">
        {sentence}
      </span>
      <span lang="fr" className="card-fr">
        {item.fr}
      </span>
    </CardShell>
  );
}
