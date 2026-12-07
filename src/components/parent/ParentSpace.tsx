import { useCallback, useEffect, useMemo, useState } from "react";
import { Outlet } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, LockKeyhole } from "lucide-react";
import { AppLink, type AppPage } from "@/components/AppLink";
import { lastNotifyKey } from "@/components/recorder/NotifyPanel";
import { useFamilySpace } from "@/hooks/use-family-space";
import { familyCredential, storageKey } from "@/lib/family-space";
import { useCards } from "@/hooks/use-cards";
import { useDocumentLang } from "@/hooks/use-document-lang";
import { useFamily } from "@/hooks/use-family";
import { useRecordings } from "@/hooks/use-recordings";
import { useSettings } from "@/hooks/use-settings";
import { categoryCards } from "@/lib/cards";
import { addedSince } from "@/lib/custom-cards";
import { LANGS, textFor, type Text } from "@/lib/i18n";
import { checkRecordingCode } from "@/lib/recordings.functions";
import { recordingLink, sameName } from "@/lib/recordings";
import { ParentSpaceContext, type ParentSpaceValue } from "./context";

function tabs(t: Text) {
  return [
    { page: "tableau", label: t.tabDashboard },
    { page: "voix-tab", label: t.tabVoices },
    { page: "mots", label: t.tabWords },
    { page: "famille", label: t.tabFamily },
    { page: "inviter", label: t.tabInvite },
    { page: "activite", label: t.tabActivity },
  ] satisfies { page: AppPage; label: string }[];
}

/** The parent space: the code screen first, then the tabs. */
export function ParentSpace() {
  const space = useFamilySpace();
  const { slug } = space;
  const CODE_KEY = storageKey(slug, "recording-code");
  const { settings, update } = useSettings();
  const t = textFor(settings.lang, space.learnLang);
  useDocumentLang(settings.lang);
  const check = useServerFn(checkRecordingCode);

  // "checking" until the code kept on this device has been read and verified.
  const [phase, setPhase] = useState<"checking" | "locked" | "open">("checking");
  const [code, setCode] = useState("");
  const [input, setInput] = useState("");
  const [codeNote, setCodeNote] = useState("");

  useEffect(() => {
    let live = true;
    let kept = "";
    try {
      kept = window.localStorage.getItem(CODE_KEY) ?? "";
    } catch {
      // no storage: the code is asked again
    }
    if (!kept) return setPhase("locked");
    void check({ data: { code: familyCredential(slug, kept) } })
      // Without network the kept code is trusted: the server checks it again on every action.
      .catch(() => ({ ok: true }))
      .then((result) => {
        if (!live) return;
        if (result.ok) {
          setCode(kept);
          setPhase("open");
        } else {
          try {
            window.localStorage.removeItem(CODE_KEY);
          } catch {
            // nothing stored
          }
          setPhase("locked");
        }
      });
    return () => {
      live = false;
    };
  }, [check, slug, CODE_KEY]);

  const submitCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const value = input.trim();
    if (!value) return;
    setCodeNote(t.checking);
    try {
      const result = await check({ data: { code: familyCredential(slug, value) } });
      if (!result.ok) return setCodeNote(t.wrongCode);
      try {
        window.localStorage.setItem(CODE_KEY, value);
      } catch {
        // kept for this visit only
      }
      setCode(value);
      setInput("");
      setCodeNote("");
      setPhase("open");
    } catch {
      setCodeNote(t.offline);
    }
  };

  const forgetCode = useCallback(() => {
    setCode("");
    setPhase("locked");
    try {
      window.localStorage.removeItem(CODE_KEY);
    } catch {
      // nothing stored
    }
  }, [CODE_KEY]);

  return (
    <div className="min-h-dvh bg-background text-foreground">
      <header className="parent-header">
        <div className="mx-auto w-full max-w-3xl px-4 pt-3 pb-5">
          <div className="flex items-center justify-between gap-3">
            <AppLink page="home" className="toggle" aria-label={t.back}>
              <ArrowLeft aria-hidden="true" className="size-5 shrink-0" />
              {t.backShort}
            </AppLink>
            <div role="group" aria-label={t.language} className="lang-switch">
              {LANGS.map((code) => (
                <button
                  key={code}
                  type="button"
                  aria-pressed={settings.lang === code}
                  lang={code}
                  onClick={() => update({ lang: code })}
                >
                  {code.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <h1 className="mt-4 text-[32px] leading-none font-extrabold">{t.voices}</h1>
          {phase === "open" ? (
            <nav aria-label={t.tabsLabel} className="parent-tabs mt-4">
              {tabs(t).map((tab) => (
                <AppLink key={tab.page} page={tab.page} className="toggle">
                  {tab.label}
                </AppLink>
              ))}
            </nav>
          ) : null}
        </div>
      </header>

      {phase === "checking" ? (
        <p className="px-4 py-10 text-center text-lg font-bold" role="status">
          {t.loading}
        </p>
      ) : null}

      {phase === "locked" ? (
        <main className="mx-auto grid min-h-[70dvh] w-full max-w-md place-items-center px-4 py-8">
          <form onSubmit={(e) => void submitCode(e)} className="voices-panel w-full text-center">
            <LockKeyhole aria-hidden="true" className="mx-auto size-12" />
            <label
              htmlFor="parent-code"
              className="mt-3 block text-2xl leading-tight font-extrabold"
            >
              {t.codeScreenIntro}
            </label>
            <input
              id="parent-code"
              type="password"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.code}
              autoComplete="off"
              maxLength={200}
              className="voices-input mt-4 text-center"
            />
            <button type="submit" className="big-button big-button-accent mt-4 w-full">
              {t.enter}
            </button>
            <p role="status" className="mt-3 min-h-6 text-base font-bold">
              {codeNote}
            </p>
          </form>
        </main>
      ) : null}

      {phase === "open" ? (
        <OpenSpace t={t} code={code} forgetCode={forgetCode} settings={settings} update={update} />
      ) : null}
    </div>
  );
}

type OpenProps = Pick<ParentSpaceValue, "t" | "code" | "forgetCode" | "settings" | "update">;

/** The space itself. Nothing in it is loaded before the code is accepted. */
function OpenSpace({ t, code: typedCode, forgetCode, settings, update }: OpenProps) {
  const space = useFamilySpace();
  // What the server is sent: the code, marked with the family it belongs to.
  const code = familyCredential(space.slug, typedCode);
  const recordings = useRecordings();
  const cardsState = useCards();
  // Knowing the code also lets this device see the family cards.
  const family = useFamily(code);
  const [since, setSince] = useState("");
  const [person, setPerson] = useState<string | null>(null);

  useEffect(() => {
    try {
      setSince(window.localStorage.getItem(lastNotifyKey(space.slug)) ?? "");
    } catch {
      // counted from the start
    }
  }, [space.slug]);

  const { categories, custom } = cardsState;
  const { rows, names } = recordings;
  const groups = useMemo(
    () =>
      categories.map((category) => ({
        category,
        cards: categoryCards(category, space.learnLang),
      })),
    [categories, space.learnLang],
  );
  const cards = useMemo(() => groups.flatMap((group) => group.cards), [groups]);
  const people = useMemo(() => {
    const all: string[] = [];
    const candidates = [
      ...names,
      ...family.rows.map((row) => row.recorder_name),
      ...family.cards.map((card) => card.recorder_name),
    ];
    for (const name of candidates) {
      if (name.trim() && !all.some((known) => sameName(known, name))) all.push(name);
    }
    return all.sort((a, b) => a.localeCompare(b, "tr"));
  }, [names, family.rows, family.cards]);
  const fresh = useMemo(() => addedSince(custom, since), [custom, since]);
  const missingFor = useCallback(
    (name: string) =>
      fresh.filter(
        (card) => !rows.some((row) => row.recorder_name === name && row.card_id === card.id),
      ).length,
    [fresh, rows],
  );

  const value = useMemo<ParentSpaceValue>(
    () => ({
      t,
      lang: settings.lang,
      code,
      forgetCode,
      settings,
      update,
      recordings,
      cardsState,
      family,
      groups,
      cards,
      people,
      link: recordingLink(window.location.origin, typedCode, space.slug),
      space,
      since,
      setSince,
      person,
      setPerson,
      fresh,
      missingFor,
    }),
    [
      t,
      settings,
      update,
      code,
      typedCode,
      space,
      forgetCode,
      recordings,
      cardsState,
      family,
      groups,
      cards,
      people,
      since,
      person,
      fresh,
      missingFor,
    ],
  );

  return (
    <ParentSpaceContext.Provider value={value}>
      <main className="mx-auto w-full max-w-3xl px-4 pt-4 pb-10">
        <Outlet />
      </main>
    </ParentSpaceContext.Provider>
  );
}
