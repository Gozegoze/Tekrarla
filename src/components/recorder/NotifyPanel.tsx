import { useEffect, useState } from "react";
import { Copy, Send } from "lucide-react";
import type { Text } from "@/lib/i18n";
import { whatsappUrl } from "@/lib/family-message";

import { useFamilySpace } from "@/hooks/use-family-space";
import { storageKey } from "@/lib/family-space";

/** Where a family's "last time the family was told" is kept on this device. */
export const lastNotifyKey = (slug: string) => storageKey(slug, "last-notify");

type Props = {
  t: Text;
  /** Added words are counted from this moment (ISO), or from the start when empty. */
  since: string;
  onSince: (since: string) => void;
  count: number;
  /** The prepared Turkish message: for the family, or for one person. */
  message: string;
  /** Set when the message is for one person ("Relancer"). */
  person: string | null;
  onEveryone: () => void;
};

function toDateInput(iso: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Parent screen: a ready Turkish WhatsApp message about the words added since a date. */
export function NotifyPanel({ t, since, onSince, count, message, person, onEveryone }: Props) {
  const { slug, learnLang } = useFamilySpace();
  const [text, setText] = useState(message);
  const [copied, setCopied] = useState(false);
  // The prepared message replaces what was typed whenever the words, date or person change.
  useEffect(() => {
    setText(message);
    setCopied(false);
  }, [message]);

  // The next visit counts from now. This visit keeps its date, so the message stays on screen.
  const used = () => {
    try {
      window.localStorage.setItem(lastNotifyKey(slug), new Date().toISOString());
    } catch {
      // fine without storage
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      used();
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="voices-panel mt-3" aria-labelledby="notify-title">
      <h2 id="notify-title" className="text-2xl font-extrabold">
        {t.notifyTitle}
      </h2>
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <label className="voices-field min-w-0 flex-1">
          {t.notifySince}
          <input
            type="date"
            value={toDateInput(since)}
            onChange={(e) =>
              onSince(e.target.value ? new Date(`${e.target.value}T00:00:00`).toISOString() : "")
            }
            className="voices-input"
          />
        </label>
        {since ? (
          <button type="button" className="voices-pill" onClick={() => onSince("")}>
            {t.notifyAll}
          </button>
        ) : null}
      </div>
      <p className="mt-2 text-lg font-bold" role="status">
        {t.notifyCount(count)}
      </p>
      {count > 0 ? (
        <>
          <label className="voices-field mt-3">
            {person ? t.messageFor(person) : t.messageLabel}
            <textarea
              lang={learnLang}
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={7}
              className="voices-input voices-textarea"
            />
          </label>
          {person ? (
            <button type="button" className="mt-1 text-base font-bold underline" onClick={onEveryone}>
              {t.messageForAll}
            </button>
          ) : null}
          <a
            href={whatsappUrl(text)}
            target="_blank"
            rel="noopener noreferrer"
            className="big-button big-button-accent mt-3 w-full"
            onClick={used}
          >
            <Send aria-hidden="true" className="size-7 shrink-0" />
            {t.sendWhatsapp}
          </a>
          <button type="button" className="voices-pill mt-3" onClick={() => void copy()}>
            <Copy aria-hidden="true" className="size-4" />
            {t.copyMessage}
          </button>
          <span role="status" className="ml-3 text-base font-bold">
            {copied ? t.messageCopied : ""}
          </span>
        </>
      ) : null}
    </section>
  );
}
