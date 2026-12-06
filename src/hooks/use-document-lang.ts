import { useEffect } from "react";

/** Tells the browser and screen readers which language the page is written in. */
export function useDocumentLang(lang: string) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.lang;
    root.lang = lang;
    return () => {
      root.lang = previous;
    };
  }, [lang]);
}
