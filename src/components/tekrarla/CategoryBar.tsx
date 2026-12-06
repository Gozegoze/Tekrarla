import { useEffect, useRef } from "react";
import type { Category } from "@/data/words";
import type { Lang } from "@/lib/i18n";
import { CardArt } from "./CardArt";

type Props = {
  categories: readonly Category[];
  selected: string;
  onSelect: (id: string) => void;
  lang: Lang;
  label: string;
};

/** Horizontally scrollable pills, one per category. */
export function CategoryBar({ categories, selected, onSelect, lang, label }: Props) {
  const currentRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    currentRef.current?.scrollIntoView?.({ inline: "center", block: "nearest" });
  }, [selected]);

  return (
    <nav aria-label={label} className="sticky top-0 z-20 bg-background">
      <ul className="pill-row mx-auto flex max-w-6xl gap-3 overflow-x-auto px-4 py-3">
        {categories.map((category) => {
          const current = category.id === selected;
          return (
            <li key={category.id} className="shrink-0">
              <button
                ref={current ? currentRef : undefined}
                type="button"
                aria-pressed={current}
                aria-label={`${category.tr} (${lang === "tr" ? category.hintTr : category.fr})`}
                onClick={() => onSelect(category.id)}
                data-tone={category.id}
                className="pill"
              >
                <span className="pill-icon">
                  <CardArt art={category} eager />
                </span>
                <span lang="tr">{category.tr}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
