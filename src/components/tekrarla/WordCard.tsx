import { punctuate } from "@/lib/punctuation";
import { useRef } from "react";
import type { Frame, FrameItem, Word } from "@/data/words";
import { frameSentence, leadAndNoun, type CardArtData } from "@/lib/cards";
import { otherLang } from "@/lib/family-space";
import { useFamilySpace } from "@/hooks/use-family-space";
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
  const { learnLang } = useFamilySpace();
  return (
    <CardShell art={word} label={`${word.tr}, ${word.fr}`} {...state}>
      <span
        lang={learnLang}
        className={phrase ? "card-word card-word-phrase" : "card-word"}
        style={{ "--chars": Math.max(word.tr.length, 4) } as React.CSSProperties}
      >
        {word.tr}
      </span>
      {word.sound ? (
        <span lang={learnLang} className="card-sound">
          {word.sound}
        </span>
      ) : null}
      <span lang={otherLang(learnLang)} className="card-fr">
        {punctuate(word.fr, otherLang(learnLang))}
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
  const { learnLang } = useFamilySpace();
  const sentence = frameSentence(frame, item);
  // French game: the small word(s) come before the noun, exactly as written in the data.
  const lead = item.lead;
  const chars = lead ? leadAndNoun(item).length : item.root.length + item.ending.length;
  return (
    <CardShell art={item} label={`${sentence}, ${item.fr}`} {...state}>
      <span
        lang={learnLang}
        className="card-word"
        style={{ "--chars": Math.max(chars + 2, 5) } as React.CSSProperties}
      >
        <span className="card-word-pill">
          {lead ? (
            <>
              <span className="card-ending">{lead}</span>
              {lead.endsWith("'") ? "" : " "}
              {item.root}
            </>
          ) : (
            <>
              {item.root}
              <span className="card-ending">{item.ending}</span>
            </>
          )}
        </span>
      </span>
      <span lang={learnLang} className="card-sentence">
        {sentence}
      </span>
      <span lang={otherLang(learnLang)} className="card-fr">
        {punctuate(item.fr, otherLang(learnLang))}
      </span>
    </CardShell>
  );
}
