import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { allCards } from "@/lib/cards";
import { contentFor } from "@/lib/content";
import { useFamilySpace } from "./use-family-space";
import { withCustomCards, type CustomCard } from "@/lib/custom-cards";
import { listCustomCards } from "@/lib/custom-cards.functions";
import { frenchPunctuation } from "@/lib/punctuation";

/** The cards of the app: the data file plus the words added from the parent screen. */
export function useCards() {
  const [custom, setCustom] = useState<CustomCard[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const { slug, learnLang } = useFamilySpace();
  const list = useServerFn(listCustomCards);

  const reload = useCallback(async () => {
    try {
      setCustom(await list(slug ? { data: { family: slug } } : undefined));
      setStatus("ready");
    } catch {
      // Without them the app still works with the cards of the data file.
      setStatus("error");
    }
  }, [list, slug]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const categories = useMemo(
    () =>
      withCustomCards(
        contentFor(learnLang),
        // Words added by a French-learning family follow the French rule like the others.
        learnLang === "fr"
          ? custom.map((card) => ({
              ...card,
              tr: frenchPunctuation(card.tr),
              sound: card.sound ? frenchPunctuation(card.sound) : card.sound,
            }))
          : custom,
        slug,
      ),
    [custom, learnLang, slug],
  );
  const cards = useMemo(() => allCards(categories, learnLang), [categories, learnLang]);

  return { custom, categories, cards, status, reload };
}
