import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { createFamily } from "@/lib/families.functions";
import {
  APP_NAME,
  MIN_CODE_LENGTH,
  appPath,
  otherLang,
  proposeCode,
  storageKey,
  tidyCode,
  type LearnLang,
} from "@/lib/family-space";
import { whatsappUrl } from "@/lib/family-message";
import { cleanName, recordingLink } from "@/lib/recordings";
import type { RecorderText } from "@/lib/recorder-text";

type Props = {
  T: RecorderText;
  /** The code of the family this person records for, marked with that family. */
  code: string;
  /** The language that family learns: the new one learns the other. */
  learnLang: LearnLang;
  /** The first name already typed on the recording page. */
  name: string;
  onClose: () => void;
};

type Done = { code: string; links: { child: string; parent: string; record: string } };

/** "The same app for my child": a short form, then the three links of the new family. */
export function CreateFamily({ T, code, learnLang, name, onClose }: Props) {
  const create = useServerFn(createFamily);
  const [child, setChild] = useState("");
  const [parent, setParent] = useState(name);
  const [newCode, setNewCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [done, setDone] = useState<Done | null>(null);
  const [copied, setCopied] = useState("");

  // Proposed after the first render, so the server and the browser draw the same page.
  useEffect(() => setNewCode(proposeCode(learnLang)), [learnLang]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const tidy = tidyCode(newCode);
    if (!cleanName(child) || !cleanName(parent) || tidy.length < MIN_CODE_LENGTH) {
      return setNote(T.createMissing);
    }
    setBusy(true);
    setNote("");
    try {
      const result = await create({
        data: { code, childName: child, parentName: parent, newCode: tidy },
      });
      if (!result.ok) {
        if (result.reason === "invalid") return setNote(T.createMissing);
        return setNote(result.reason === "limit" ? T.createLimit : T.createFailed);
      }
      const { slug } = result;
      // This device opens the new parent space directly and greets the child by name.
      try {
        window.localStorage.setItem(storageKey(slug, "recording-code"), tidy);
        window.localStorage.setItem(storageKey(slug, "family-token"), result.token);
        window.localStorage.setItem(
          storageKey(slug, "settings"),
          JSON.stringify({ childName: cleanName(child).slice(0, 30) }),
        );
      } catch {
        // without storage the code is simply typed again
      }
      const origin = window.location.origin;
      setDone({
        code: tidy,
        links: {
          child: `${origin}${appPath(slug, "")}`,
          parent: `${origin}${appPath(slug, "/voix")}`,
          record: recordingLink(origin, tidy, slug),
        },
      });
    } catch {
      setNote(T.createFailed);
    } finally {
      setBusy(false);
    }
  };

  const copy = async (what: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
    } catch {
      setCopied("");
    }
  };

  if (done) {
    const rows = [
      { key: "child", label: T.linkChild, value: done.links.child },
      { key: "parent", label: T.linkParent, value: done.links.parent },
      { key: "record", label: T.linkRecord, value: done.links.record },
    ];
    return (
      <div className="flex w-full flex-1 flex-col items-stretch gap-5 py-4 text-left">
        <h1 className="text-center text-4xl leading-tight font-extrabold">{T.doneTitle}</h1>
        <div className="recorder-send">
          <p>{T.doneCode}</p>
          <p className="text-3xl font-extrabold break-all" data-testid="new-code">
            {done.code}
          </p>
          <button
            type="button"
            className="recorder-link self-center"
            onClick={() => void copy("code", done.code)}
          >
            {copied === "code" ? T.copied : T.copy}
          </button>
        </div>
        {rows.map((row) => (
          <div key={row.key} className="flex flex-col gap-2">
            <p className="text-xl leading-snug font-extrabold">{row.label}</p>
            <input
              readOnly
              value={row.value}
              aria-label={row.label}
              onFocus={(e) => e.currentTarget.select()}
              className="recorder-input text-lg"
            />
            <button
              type="button"
              className="recorder-button recorder-button-quiet recorder-button-small"
              onClick={() => void copy(row.key, row.value)}
            >
              {copied === row.key ? T.copied : T.copy}
            </button>
          </div>
        ))}
        <a
          className="recorder-button recorder-button-ok recorder-button-huge text-center"
          href={whatsappUrl(T.noteToSelf(APP_NAME[otherLang(learnLang)], done.links, done.code))}
          target="_blank"
          rel="noreferrer"
        >
          {T.sendToMe}
        </a>
        <button type="button" className="recorder-link self-center" onClick={onClose}>
          {T.backToRecording}
        </button>
      </div>
    );
  }

  return (
    <form
      className="flex w-full flex-1 flex-col items-stretch justify-center gap-5 py-4 text-left"
      onSubmit={(e) => void submit(e)}
    >
      <h1 className="text-center text-3xl leading-tight font-extrabold">{T.createTitle}</h1>
      <p className="text-xl leading-snug font-medium">{T.createIntro}</p>
      <label className="flex flex-col gap-2 text-2xl font-bold">
        {T.createChild}
        <input
          value={child}
          onChange={(e) => setChild(e.target.value)}
          maxLength={30}
          autoComplete="off"
          className="recorder-input"
        />
      </label>
      <label className="flex flex-col gap-2 text-2xl font-bold">
        {T.createParent}
        <input
          value={parent}
          onChange={(e) => setParent(e.target.value)}
          maxLength={40}
          autoComplete="given-name"
          className="recorder-input"
        />
      </label>
      <label className="flex flex-col gap-2 text-2xl font-bold">
        {T.createCode}
        <input
          value={newCode}
          onChange={(e) => setNewCode(e.target.value)}
          maxLength={80}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          className="recorder-input"
        />
        <span className="text-lg leading-snug font-medium">{T.createCodeHelp}</span>
      </label>
      <p className="text-base leading-snug font-medium">{T.createNotice}</p>
      {note ? (
        <p role="alert" className="text-xl font-bold">
          {note}
        </p>
      ) : null}
      <button type="submit" disabled={busy} className="recorder-button recorder-button-huge">
        {busy ? T.creating : T.create}
      </button>
      <button type="button" className="recorder-link self-center" onClick={onClose}>
        {T.createBack}
      </button>
    </form>
  );
}
