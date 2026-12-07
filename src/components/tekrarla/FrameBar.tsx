import type { Frame } from "@/data/words";
import { frameExplanation } from "@/lib/content";
import type { LearnLang } from "@/lib/family-space";
import type { Lang } from "@/lib/i18n";

type Props = {
  frames: Frame[];
  selected: string;
  onSelect: (id: string) => void;
  lang: Lang;
  learnLang: LearnLang;
};

/** Phrase game: one button per sentence frame, then the ending rule of the chosen frame. */
export function FrameBar({ frames, selected, onSelect, lang, learnLang }: Props) {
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
                <span lang={learnLang} className="text-lg leading-tight font-extrabold">
                  {before}
                  <span aria-hidden="true" className="frame-blank" />
                  <span className="sr-only">…</span>
                  {after}
                </span>
                {/* The translation of the frame helps only a parent who reads the other language. */}
                {lang !== learnLang ? (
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
          {frameExplanation(learnLang, lang)}
        </p>
      ) : null}
    </div>
  );
}
