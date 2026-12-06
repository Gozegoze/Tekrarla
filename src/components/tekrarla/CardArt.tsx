import { useState } from "react";
import type { Word } from "@/data/words";

// Every illustration in src/assets/cards is picked up by file name.
const images = import.meta.glob<string>("../../assets/cards/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});

function imageUrl(name: string | undefined): string | undefined {
  return name ? images[`../../assets/cards/${name}.webp`] : undefined;
}

const BALL_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[50, 50]],
  2: [
    [30, 50],
    [70, 50],
  ],
  3: [
    [50, 30],
    [28, 68],
    [72, 68],
  ],
};
const BALL_COLORS = ["var(--ball-1)", "var(--ball-2)", "var(--ball-3)"];

type Art = Pick<Word, "emoji" | "image" | "blob" | "balls" | "imageUrl" | "photo">;

/** The picture of a card: illustration, colour blob, balls, or the emoji as a fallback. */
export function CardArt({ art, eager = false }: { art: Art; eager?: boolean }) {
  // A picture that cannot be loaded gives way to the emoji.
  const [broken, setBroken] = useState<string | null>(null);
  const found = imageUrl(art.image) ?? art.imageUrl;
  const url = found === broken ? undefined : found;
  let content;
  if (art.blob) {
    content = (
      <svg viewBox="0 0 100 100" className="size-[78%]" aria-hidden="true">
        <path
          d="M50 9c15-2 31 6 37 20 6 13 5 30-4 42-9 13-25 21-41 19-15-2-28-12-33-26-5-15-1-33 11-44 8-7 19-10 30-11z"
          fill={art.blob}
          stroke="var(--art-ink)"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M30 33c4-7 11-11 19-12"
          fill="none"
          stroke="var(--art-shine)"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </svg>
    );
  } else if (art.balls) {
    const layout = BALL_LAYOUTS[art.balls] ?? BALL_LAYOUTS[3] ?? [];
    const r = art.balls === 1 ? 26 : 19;
    content = (
      <svg viewBox="0 0 100 100" className="size-[86%]" aria-hidden="true">
        {layout.map(([cx, cy], i) => (
          <g key={i}>
            <circle
              cx={cx}
              cy={cy}
              r={r}
              fill={BALL_COLORS[i % BALL_COLORS.length]}
              stroke="var(--art-ink)"
              strokeWidth="4.5"
            />
            <path
              d={`M${cx - r * 0.55} ${cy - r * 0.2}a${r * 0.6} ${r * 0.6} 0 0 1 ${r * 0.5} -${r * 0.45}`}
              fill="none"
              stroke="var(--art-shine)"
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
      </svg>
    );
  } else if (url) {
    content = (
      <img
        src={url}
        alt=""
        width={512}
        height={512}
        loading={eager ? "eager" : "lazy"}
        decoding="async"
        draggable={false}
        onError={() => setBroken(url)}
        className={art.photo ? "card-photo" : "size-[84%] object-contain"}
      />
    );
  } else {
    content = (
      <span aria-hidden="true" className="card-emoji">
        {art.emoji}
      </span>
    );
  }
  return <span className="card-art">{content}</span>;
}
