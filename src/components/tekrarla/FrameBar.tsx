import { FRAME_EXPLANATION, FRAME_EXPLANATION_TR, type Frame } from "@/data/words";
import type { Lang } from "@/lib/i18n";

type Props = {
  frames: Frame[];
  selected: string;
  onSelect: (id: string) => void;
  lang: Lang;
};

/** Phrase game: one button per sentence frame, then the ending rule of the chosen frame. */
export function FrameBar({ frames, selected, onSelect, lang }: Props) {
  const current = frames.find((frame) => frame.id === selected);
  return (
    <div className="mb-5">
      <ul className="flex flex-wrap gap-2.5">
        {frames.map((frame) => {
          const [before, after] = frame.tr.split("___");
          return (
            <li key={frame.id}>
              <button
                type="button"
                data-frame={frame.id}
                aria-pressed={frame.id === selected}
                onClick={() => onSelect(frame.id)}
                className="frame-button"
              >
                <span lang="tr" className="text-lg leading-tight font-extrabold">
                  {before}
                  <span aria-hidden="true" className="frame-blank" />
                  <span className="sr-only">…</span>
                  {after}
                </span>
                {lang === "fr" ? (
                  <span className="text-sm leading-tight font-bold opacity-80">{frame.fr}</span>
                ) : null}
              </button>
            </li>
          );
        })}
      </ul>
      {current ? (
        <p className="mt-3 text-base leading-snug font-medium text-muted-foreground">
          <span className="mr-2 inline-block rounded-full bg-accent px-3 py-0.5 font-bold text-accent-foreground">
            {lang === "tr" ? current.ruleTr : current.rule}
          </span>
          {lang === "tr" ? FRAME_EXPLANATION_TR : FRAME_EXPLANATION}
        </p>
      ) : null}
    </div>
  );
}
