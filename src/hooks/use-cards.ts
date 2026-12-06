import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { CATEGORIES } from "@/data/words";
import { allCards } from "@/lib/cards";
import { withCustomCards, type CustomCard } from "@/lib/custom-cards";
import { listCustomCards } from "@/lib/custom-cards.functions";

/** The cards of the app: the data file plus the words added from the parent screen. */
export function useCards() {
  const [custom, setCustom] = useState<CustomCard[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const list = useServerFn(listCustomCards);

  const reload = useCallback(async () => {
    try {
      setCustom(await list());
      setStatus("ready");
    } catch {
      // Without them the app still works with the cards of the data file.
      setStatus("error");
    }
  }, [list]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const categories = useMemo(() => withCustomCards(CATEGORIES, custom), [custom]);
  const cards = useMemo(() => allCards(categories), [categories]);

  return { custom, categories, cards, status, reload };
}
