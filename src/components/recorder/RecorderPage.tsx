import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, Clock, Mic, Volume2 } from "lucide-react";
import { CardArt } from "@/components/tekrarla/CardArt";
import { useRecorder, type Take } from "@/hooks/use-recorder";
import { useCards } from "@/hooks/use-cards";
import { playableRecording, useFamily } from "@/hooks/use-family";
import { useRecordings } from "@/hooks/use-recordings";
import { newCardIds } from "@/lib/custom-cards";
import { ownRecordCards } from "@/lib/family";
import { recordRecorderEvent } from "@/lib/custom-cards.functions";
import {
  allPending,
  pendingKey,
  putPending,
  removePending,
  type PendingRecording,
} from "@/lib/recording-queue";
import {
  checkRecordingCode,
  deleteRecording,
  reportUploadProblem,
  uploadRecording,
  uploadRecordingAsText,
} from "@/lib/recordings.functions";
import { cleanName, sameName, takeState } from "@/lib/recordings";
import { useDocumentLang } from "@/hooks/use-document-lang";

const NAME_KEY = "tekrarla:recorder-name";
const RETRY_MS = 5000;
// "Kaydedildi!" stays this long, with "Geri al" under it, before the next card.
const UNDO_MS = 4000;
// A send that gets no answer is given up after this long, so it never blocks the others.
const SEND_TIMEOUT_MS = 45_000;
// The "not sent yet" banner appears once a take has waited this long.
const LATE_MS = 8000;
const PROBLEMS_KEY = "tekrarla:upload-problems";
// Per contributor: the moment after which added words count as new for them, until all are recorded.
const newSinceKey = (who: string) => `tekrarla:new-since:${who}`;

type Problem = { cardId: string; name: string; message: string; mime: string; size: number };

function readProblems(): Problem[] {
  try {
    const list: unknown = JSON.parse(window.localStorage.getItem(PROBLEMS_KEY) ?? "[]");
    return Array.isArray(list) ? (list as Problem[]) : [];
  } catch {
    return [];
  }
}
function writeProblems(list: Problem[]) {
  try {
    window.localStorage.setItem(PROBLEMS_KEY, JSON.stringify(list.slice(-20)));
  } catch {
    // fine without storage
  }
}
function errorText(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
function toBase64(bytes: ArrayBuffer): string {
  const view = new Uint8Array(bytes);
  let text = "";
  for (let i = 0; i < view.length; i += 0x8000) {
    text += String.fromCharCode(...view.subarray(i, i + 0x8000));
  }
  return btoa(text);
}
async function withTimeout<T>(work: (signal: AbortSignal) => Promise<T>): Promise<T> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      work(controller.signal),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          controller.abort();
          reject(new Error("no answer after 45 s"));
        }, SEND_TIMEOUT_MS);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

type Phase = "checking" | "invalid" | "unreachable" | "welcome" | "asking" | "denied" | "cards";
type Step =
  "idle" | "listening" | "working" | "playing" | "choose" | "saved" | "confirm" | "deleting";

// This page is for family members who do not read French: every word on it is Turkish.
const T = {
  wait: "Bir saniye…",
  badLink: "Bu bağlantı çalışmıyor.",
  badLinkHelp: "Bağlantıyı size gönderen kişiden yenisini isteyin.",
  noNetwork: "İnternet bağlantısı yok.",
  noNetworkHelp: "Telefonun bağlantısını kontrol edip tekrar deneyin.",
  retry: "Tekrar dene",
  micTitle: "Mikrofon",
  micNote: 'Telefonunuz mikrofon izni isteyecek. Lütfen "İzin ver"e dokunun.',
  micRefused: "Mikrofon izni verilmedi. Lütfen telefon ayarlarından mikrofona izin verin.",
  hello: "Merhaba!",
  helloName: (name: string) => `Merhaba ${name}!`,
  intro: "Türkçe kelimeleri tek tek sesli okuyacaksınız.",
  name: "Adınız",
  nameMissing: "Başlamak için adınızı yazın.",
  start: "Başla",
  notMe: "Ben değilim",
  say: "Söyleyin:",
  ownCard: "Bu sizin kartınız! Elif için kendinizi tanıtın:",
  ownTag: "Sizin kartınız",
  tapToSpeak: "Konuşmak için dokunun",
  listening: "Dinliyorum… bitince dokunun",
  unheard: "Sizi duyamadım. Telefona daha yakın konuşun.",
  playback: "Dinleyin…",
  good: "Güzel ✓ Kaydet",
  confirmHelp: 'Kaydınız güzelse kaydetmek için "Güzel ✓ Kaydet" düğmesine dokunun.',
  again: "Tekrar",
  saved: "Kaydedildi!",
  progress: (n: number, total: number) => `${n} / ${total}`,
  progressLabel: "Kaydedilen kelimeler",
  offline: "İnternet bağlantısı yok. Birazdan kendiliğinden tekrar denenecek.",
  review: "Tüm kelimelere tekrar bak",
  undo: "Geri al",
  resume: "Devam et",
  listenMine: "▶ Kaydınızı dinleyin",
  remove: "🗑 Sil",
  removeAsk: "Bu kaydı silmek istiyor musunuz?",
  removeYes: "Evet, sil",
  removeNo: "Vazgeç",
  removed: "Silindi.",
  removeFailed: "Silinemedi. İnternet bağlantısını kontrol edip tekrar deneyin.",
  recorded: "kaydedildi",
  finished: "Hepsi bitti! Çok teşekkürler ❤️",
  keepOpen: "Bu sayfayı biraz daha açık tutun, gönderim bitmek üzere.",
  canClose: "Bu sayfayı kapatabilirsiniz.",
  notSent: (n: number) => `${n} kayıt henüz gönderilmedi. Lütfen bu sayfayı açık tutun.`,
  sendNow: "Şimdi gönder",
  sending: "Gönderiliyor…",
  allSent: "Tüm kayıtlar gönderildi ✓",
  waitingToSend: "henüz gönderilmedi",
  newWords: (n: number) => `${n} yeni kelime var!`,
  isNew: "Yeni",
};

/** The page a family member opens from the secret link: one card at a time, one big button. */
export function RecorderPage() {
  const { cards: wordCards, status: cardsStatus } = useCards();
  const { rows: wordRows, names, status, reload: reloadWords } = useRecordings();
  useDocumentLang("tr");
  const recorder = useRecorder();
  const check = useServerFn(checkRecordingCode);
  const upload = useServerFn(uploadRecording);
  const uploadAsText = useServerFn(uploadRecordingAsText);
  const reportProblem = useServerFn(reportUploadProblem);
  const remove = useServerFn(deleteRecording);
  const tell = useServerFn(recordRecorderEvent);

  const [code, setCode] = useState("");
  // Opening the link with the code lets this phone see the family cards.
  const family = useFamily(code);
  const reloadFamily = family.reload;
  const reload = useCallback(async () => {
    await Promise.all([reloadWords(), reloadFamily()]);
  }, [reloadWords, reloadFamily]);
  const rows = useMemo(() => [...wordRows, ...family.rows], [wordRows, family.rows]);
  const [phase, setPhase] = useState<Phase>("checking");
  const [name, setName] = useState("");
  // The contributor using this phone, remembered so they are not asked again.
  const [typedWho, setWho] = useState("");
  const [nameHint, setNameHint] = useState(false);
  // Takes made on this phone (contributor + card): sent during this visit, or still waiting.
  const [localDone, setLocalDone] = useState<Set<string>>(new Set());
  // Names of people whose takes are still waiting on this phone, not yet known to the server.
  const [localNames, setLocalNames] = useState<string[]>([]);
  const [queueLoaded, setQueueLoaded] = useState(false);
  // Takes still on this phone: the server does not have them yet.
  const [waitingKeys, setWaitingKeys] = useState<Set<string>>(new Set());
  const [trouble, setTrouble] = useState(false);
  const [late, setLate] = useState(false);
  const [sending, setSending] = useState(false);
  // The card on screen was opened from the list of all cards.
  const [review, setReview] = useState(false);
  const [listOpen, setListOpen] = useState(false);
  const [notice, setNotice] = useState("");
  // undefined: not placed yet. null: everything is recorded.
  const [index, setIndex] = useState<number | null | undefined>(undefined);
  const [step, setStep] = useState<Step>("idle");
  const [take, setTake] = useState<Take | null>(null);
  const [unheard, setUnheard] = useState(false);
  // Words added since this person's last recording: they come first and carry a "Yeni" tag.
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const started = useRef(new Set<string>());

  const memoryQueue = useRef<PendingRecording[]>([]);
  const sessionTakes = useRef(new Map<string, Blob>());
  const flushing = useRef(false);
  const flushAgain = useRef(false);
  // Takes the server refused: kept on the phone, tried again on "Şimdi gönder" or next visit.
  const refused = useRef(new Set<string>());
  const reported = useRef(new Set<string>());
  // While one of this person's takes is being deleted, nothing is sent.
  const erasing = useRef(false);
  const cardRun = useRef(0);
  // The take being prepared when the person went to the list (its cardRun), to keep it.
  const leftEarly = useRef<number | null>(null);
  const listenRef = useRef<HTMLAudioElement | null>(null);

  // Someone who already recorded as "Nene" stays "Nene", however they typed it this time.
  // The same goes for the name the parent wrote on a family card.
  const knownNames = useMemo(
    () => [...names, ...localNames, ...family.cards.map((c) => c.recorder_name).filter(Boolean)],
    [names, localNames, family.cards],
  );
  const who = useMemo(
    () => knownNames.find((known) => sameName(known, typedWho)) ?? typedWho,
    [knownNames, typedWho],
  );
  useEffect(() => {
    if (!who || who === typedWho) return;
    setWho(who);
    try {
      window.localStorage.setItem(NAME_KEY, who);
    } catch {
      // fine without storage
    }
  }, [who, typedWho]);

  // A person whose name is on a family card gets that card first, before every word.
  const cards = useMemo(
    () => [...ownRecordCards(family.cards, who, family.photos), ...wordCards],
    [family.cards, family.photos, who, wordCards],
  );
  const total = cards.length;

  // Only this person's own takes are ever counted, played or deleted on this page.
  const mine = useMemo(
    () => new Map(rows.filter((row) => row.recorder_name === who).map((row) => [row.card_id, row])),
    [rows, who],
  );
  const isDone = useCallback(
    (id: string) => mine.has(id) || localDone.has(pendingKey(who, id)),
    [mine, localDone, who],
  );
  const doneCount = useMemo(() => cards.filter((c) => isDone(c.id)).length, [cards, isDone]);

  const verify = useCallback(
    async (value: string) => {
      if (!value) return setPhase("invalid");
      setPhase("checking");
      try {
        const result = await check({ data: { code: value } });
        setPhase(result.ok ? "welcome" : "invalid");
        if (result.ok) {
          let stored = "";
          try {
            stored = cleanName(window.localStorage.getItem(NAME_KEY) ?? "");
          } catch {
            // no storage
          }
          void tell({ data: { code: value, event: "open", name: stored } }).catch(() => undefined);
        }
      } catch {
        setPhase("unreachable");
      }
    },
    [check, tell],
  );

  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get("code") ?? "";
    setCode(value);
    try {
      const stored = cleanName(window.localStorage.getItem(NAME_KEY) ?? "");
      setName(stored);
      setWho(stored);
    } catch {
      // no storage: the first name is simply asked again
    }
    void verify(value);
    allPending()
      .then((items) => {
        setLocalDone((prev) => new Set([...prev, ...items.map((item) => item.key)]));
        setLocalNames(items.map((item) => item.name));
        setWaitingKeys(new Set(items.map((item) => item.key)));
        // Takes left from an earlier visit: say so at once.
        if (items.length > 0) setLate(true);
      })
      .catch(() => undefined)
      .finally(() => setQueueLoaded(true));
  }, [verify]);

  // ---------- Sending, with automatic retries ----------
  /** Remembers why a send failed, to tell the server as soon as it can be reached. */
  const noteProblem = useCallback((item: PendingRecording, message: string) => {
    console.warn(`[kayıt] ${item.cardId}: ${message}`);
    const mark = `${item.key}\n${message}`;
    if (reported.current.has(mark)) return;
    reported.current.add(mark);
    writeProblems([
      ...readProblems(),
      {
        cardId: item.cardId,
        name: item.name,
        message: message.slice(0, 500),
        mime: item.type.slice(0, 120),
        size: item.bytes.byteLength,
      },
    ]);
    // Kept with the take too. A take that only lives in memory is left where it is.
    if (!memoryQueue.current.includes(item)) {
      void putPending({ ...item, lastError: message }).catch(() => undefined);
    }
  }, []);

  const sendProblems = useCallback(async () => {
    let list = readProblems();
    while (list[0]) {
      const problem = list[0];
      try {
        await withTimeout((signal) => reportProblem({ data: { code, ...problem }, signal }));
      } catch {
        return;
      }
      list = list.slice(1);
      writeProblems(list);
    }
  }, [code, reportProblem]);

  /** Sends one take. Whatever happens, the take leaves the phone only once the server has it. */
  const sendOne = useCallback(
    async (item: PendingRecording): Promise<"sent" | "code" | "refused" | "failed"> => {
      let result: Awaited<ReturnType<typeof upload>>;
      // Said once per take, before the sound itself leaves: it shows a send that never arrives.
      const mark = `${item.key}:${item.bytes.byteLength}`;
      if (!started.current.has(mark)) {
        started.current.add(mark);
        void tell({
          data: {
            code,
            event: "upload_start",
            name: item.name,
            cardId: item.cardId,
            mime: item.type.slice(0, 120),
            size: item.bytes.byteLength,
          },
        }).catch(() => undefined);
      }
      try {
        const form = new FormData();
        form.set("code", code);
        form.set("cardId", item.cardId);
        form.set("name", item.name);
        form.set("file", new File([item.bytes], "voix", { type: item.type }));
        result = await withTimeout((signal) => upload({ data: form, signal }));
      } catch (asFile) {
        if (navigator.onLine === false) {
          noteProblem(item, `offline: ${errorText(asFile)}`);
          return "failed";
        }
        // Some phones and networks do not let a file through: the same sound goes as text.
        try {
          result = await withTimeout((signal) =>
            uploadAsText({
              data: {
                code,
                cardId: item.cardId,
                name: item.name,
                type: item.type.slice(0, 120),
                audio: toBase64(item.bytes),
              },
              signal,
            }),
          );
        } catch (asText) {
          noteProblem(item, `file: ${errorText(asFile)} | text: ${errorText(asText)}`);
          return "failed";
        }
        noteProblem(item, `file failed, sent as text instead: ${errorText(asFile)}`);
      }
      if (result.ok) return "sent";
      if (result.reason === "code") return "code";
      // The server already noted this one itself.
      console.warn(`[kayıt] ${item.cardId}: ${result.reason}: ${result.detail}`);
      return result.reason === "rejected" ? "refused" : "failed";
    },
    [code, upload, uploadAsText, noteProblem, tell],
  );

  const flush = useCallback(
    async (manual = false) => {
      if (!code || erasing.current) return;
      if (manual) refused.current.clear();
      if (flushing.current) {
        flushAgain.current = true;
        return;
      }
      flushing.current = true;
      if (manual) setSending(true);
      let sent = 0;
      try {
        const stored = await allPending().catch(() => [] as PendingRecording[]);
        const items = [
          ...stored,
          ...memoryQueue.current.filter((m) => !stored.some((item) => item.key === m.key)),
        ];
        setWaitingKeys(new Set(items.map((item) => item.key)));
        let failed = false;
        for (const item of items) {
          if (refused.current.has(item.key)) continue;
          const outcome = await sendOne(item);
          if (outcome === "code") {
            // The link stopped working: the recordings stay on the phone.
            setPhase("invalid");
            return;
          }
          if (outcome === "refused") {
            refused.current.add(item.key);
            continue;
          }
          if (outcome === "failed") {
            // No point trying the others now: all of them stay on the phone for the next try.
            failed = true;
            break;
          }
          // Only now, with the server's yes, does the take leave the phone.
          await removePending(item.key).catch(() => undefined);
          memoryQueue.current = memoryQueue.current.filter((m) => m.key !== item.key);
          sent += 1;
          setWaitingKeys((prev) => {
            const next = new Set(prev);
            next.delete(item.key);
            return next;
          });
        }
        setTrouble(failed);
        await sendProblems();
      } catch {
        setTrouble(true);
      } finally {
        flushing.current = false;
        setSending(false);
        if (sent > 0) void reload();
        if (flushAgain.current) {
          flushAgain.current = false;
          void flush();
        }
      }
    },
    [code, sendOne, sendProblems, reload],
  );

  const hasWaiting = waitingKeys.size > 0;
  useEffect(() => {
    if (!hasWaiting) return setLate(false);
    const timer = setTimeout(() => setLate(true), LATE_MS);
    return () => clearTimeout(timer);
  }, [hasWaiting]);

  useEffect(() => {
    if (phase !== "cards" && phase !== "welcome") return;
    void flush();
    const timer = setInterval(() => void flush(), RETRY_MS);
    const online = () => void flush();
    window.addEventListener("online", online);
    return () => {
      clearInterval(timer);
      window.removeEventListener("online", online);
    };
  }, [phase, flush]);

  // ---------- Moving from card to card ----------
  const firstUndone = useCallback(
    (from: number, done: (id: string) => boolean, first: Set<string>): number | null => {
      const scan = (wanted: (id: string) => boolean): number | null => {
        for (let step = 0; step < total; step++) {
          const i = (from + step) % total;
          const card = cards[i];
          if (card && wanted(card.id) && !done(card.id)) return i;
        }
        return null;
      };
      // Their own card first, then new words, then the rest in the order of the app.
      const own = new Set(cards.filter((c) => c.own).map((c) => c.id));
      return (
        (own.size > 0 ? scan((id) => own.has(id)) : null) ??
        (first.size > 0 ? scan((id) => first.has(id)) : null) ??
        scan(() => true)
      );
    },
    [cards, total],
  );

  const goTo = useCallback(
    (next: number | null) => {
      cardRun.current += 1;
      listenRef.current?.pause();
      recorder.stop();
      setTake(null);
      setUnheard(false);
      setNotice("");
      setStep("idle");
      setIndex(next);
    },
    [recorder],
  );

  const ready =
    queueLoaded &&
    status !== "loading" &&
    cardsStatus !== "loading" &&
    family.status !== "loading";
  useEffect(() => {
    if (phase !== "cards" || !ready || index !== undefined) return;
    // A returning contributor: words added after their last recording are new for them.
    const last = [...mine.values()].reduce(
      (latest, row) => (row.created_at > latest ? row.created_at : latest),
      "",
    );
    let since = last || null;
    try {
      const stored = window.localStorage.getItem(newSinceKey(who));
      if (stored && since && Date.parse(stored) < Date.parse(since)) since = stored;
      const fresh = newCardIds(cards, since, isDone);
      if (since && fresh.length > 0) window.localStorage.setItem(newSinceKey(who), since);
      else window.localStorage.removeItem(newSinceKey(who));
    } catch {
      // fine without storage
    }
    const fresh = new Set(newCardIds(cards, since, isDone));
    setNewIds(fresh);
    setIndex(firstUndone(0, isDone, fresh));
  }, [phase, ready, index, firstUndone, isDone, mine, cards, who]);

  const begin = async () => {
    const typed = cleanName(who || name);
    if (!typed) return setNameHint(true);
    const clean = knownNames.find((known) => sameName(known, typed)) ?? typed;
    setWho(clean);
    setName(clean);
    setIndex(undefined);
    try {
      window.localStorage.setItem(NAME_KEY, clean);
    } catch {
      // fine without storage
    }
    void tell({ data: { code, event: "name", name: clean } }).catch(() => undefined);
    setPhase("asking");
    setPhase((await recorder.open()) ? "cards" : "denied");
  };

  const notMe = () => {
    setWho("");
    setName("");
    setIndex(undefined);
    setReview(false);
    setListOpen(false);
    sessionTakes.current.clear();
    try {
      window.localStorage.removeItem(NAME_KEY);
    } catch {
      // nothing stored
    }
  };

  const card = typeof index === "number" ? cards[index] : undefined;

  // The recorder stopped by itself (silence or 10 s): show that the take is being prepared.
  useEffect(() => {
    if (!recorder.listening) setStep((s) => (s === "listening" ? "working" : s));
  }, [recorder.listening]);

  const onMainButton = () => {
    if (step === "listening") {
      setStep("working");
      recorder.stop();
      return;
    }
    if (step !== "idle") return;
    const run = cardRun.current;
    listenRef.current?.pause();
    setUnheard(false);
    setNotice("");
    setStep("listening");
    const cardId = card?.id;
    recorder.start((result) => {
      if (run !== cardRun.current) {
        // She left for the list before the take was ready: it is kept all the same.
        if (cardId && leftEarly.current === run && result.heard) void store(cardId, result.blob);
        return;
      }
      if (!result.heard) {
        setUnheard(true);
        setStep("idle");
        return;
      }
      setTake(result);
      setStep("playing");
      void recorder.playTake(result).then(() => {
        if (run === cardRun.current) setStep((s) => (s === "playing" ? "choose" : s));
      });
    });
  };

  /** Puts a take in this phone's queue and starts sending it. Returns its key. */
  const store = async (cardId: string, blob: Blob): Promise<string> => {
    const item: PendingRecording = {
      key: pendingKey(who, cardId),
      cardId,
      name: who,
      bytes: await blob.arrayBuffer(),
      type: blob.type || "audio/wav",
    };
    // Kept on the phone first, so a bad network never loses it.
    await putPending(item).catch(() => {
      memoryQueue.current = [...memoryQueue.current.filter((m) => m.key !== item.key), item];
    });
    sessionTakes.current.set(cardId, blob);
    setLocalNames((prev) => (prev.includes(who) ? prev : [...prev, who]));
    setLocalDone((prev) => new Set(prev).add(item.key));
    setWaitingKeys((prev) => new Set(prev).add(item.key));
    void flush();
    return item.key;
  };

  const keep = async () => {
    if (!card || !take || typeof index !== "number") return;
    const run = cardRun.current;
    const key = await store(card.id, take.blob);
    const done = new Set(localDone).add(key);
    const doneNow = (id: string) => mine.has(id) || done.has(pendingKey(who, id));
    setStep("saved");
    setTimeout(() => {
      if (run !== cardRun.current) return;
      if (review) {
        // Opened from the list: back to the list.
        goTo(index);
        return setListOpen(true);
      }
      goTo(firstUndone(index + 1, doneNow, newIds));
    }, UNDO_MS);
  };

  /**
   * Deletes this person's own take of a card: from the phone if it was still waiting,
   * and from the server under their own name only.
   */
  const erase = async (cardId: string): Promise<boolean> => {
    const key = pendingKey(who, cardId);
    erasing.current = true;
    try {
      // A take on its way to the server arrives first, so it cannot come back after the delete.
      while (flushing.current) await new Promise((resolve) => setTimeout(resolve, 100));
      const result = await remove({ data: { code, cardId, name: cleanName(who) } });
      if (!result.ok) {
        setPhase("invalid");
        return false;
      }
      await removePending(key).catch(() => undefined);
      memoryQueue.current = memoryQueue.current.filter((m) => m.key !== key);
      sessionTakes.current.delete(cardId);
      refused.current.delete(key);
      const without = (prev: Set<string>) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      };
      setLocalDone(without);
      setWaitingKeys(without);
      await reload().catch(() => undefined);
      return true;
    } catch {
      return false;
    } finally {
      erasing.current = false;
      void flush();
    }
  };

  /** "Geri al" and "Evet, sil": delete the take, then the card is ready to record again. */
  const eraseCurrent = async (successNote: string) => {
    if (!card) return;
    cardRun.current += 1;
    const run = cardRun.current;
    listenRef.current?.pause();
    setTake(null);
    setStep("deleting");
    const ok = await erase(card.id);
    if (run !== cardRun.current) return;
    setNotice(ok ? successNote : T.removeFailed);
    setStep("idle");
  };

  const listen = async () => {
    if (!card) return;
    let blob = sessionTakes.current.get(card.id);
    if (!blob) {
      const pending = (await allPending().catch(() => [])).find(
        (p) => p.key === pendingKey(who, card.id),
      );
      if (pending) blob = new Blob([pending.bytes], { type: pending.type });
    }
    const row = mine.get(card.id);
    const src = blob
      ? URL.createObjectURL(blob)
      : row
        ? await playableRecording(row.file_path)
        : null;
    if (!src) return;
    const audio = (listenRef.current ??= new Audio());
    audio.src = src;
    void audio.play().catch(() => undefined);
  };

  const openList = () => {
    // Leaving a card with a take that was heard keeps it: only "Tekrar" throws a take away.
    if (card && take && (step === "playing" || step === "choose")) void store(card.id, take.blob);
    else if (step === "listening" || step === "working") leftEarly.current = cardRun.current;
    cardRun.current += 1;
    listenRef.current?.pause();
    recorder.stop();
    setTake(null);
    setStep("idle");
    setListOpen(true);
  };
  const openFromList = (i: number) => {
    setReview(true);
    setListOpen(false);
    goTo(i);
  };
  const resume = () => {
    setReview(false);
    setListOpen(false);
    goTo(firstUndone(0, isDone, newIds));
  };

  // ---------- Screens ----------
  const shell = (children: React.ReactNode) => (
    <main lang="tr" className="recorder-page">
      <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center px-5 py-6 text-center">
        {children}
      </div>
    </main>
  );
  const message = (title: string, text?: string, action?: React.ReactNode) =>
    shell(
      <div className="flex flex-1 flex-col items-center justify-center gap-6">
        <h1 className="text-4xl leading-tight font-extrabold">{title}</h1>
        {text ? <p className="text-2xl leading-snug font-medium">{text}</p> : null}
        {action}
      </div>,
    );

  // Takes still on the phone are said clearly, with a way to send them at once.
  const banner =
    hasWaiting && (late || trouble) ? (
      <div role="status" className="recorder-send">
        <p>{T.notSent(waitingKeys.size)}</p>
        {trouble ? <p className="text-lg leading-snug font-bold">{T.offline}</p> : null}
        <button
          type="button"
          className="recorder-button recorder-button-huge"
          disabled={sending}
          onClick={() => void flush(true)}
        >
          {sending ? T.sending : T.sendNow}
        </button>
      </div>
    ) : !hasWaiting && localDone.size > 0 ? (
      <p role="status" className="recorder-send recorder-send-done">
        {T.allSent}
      </p>
    ) : null;

  const newCount = cards.filter((c) => newIds.has(c.id) && !isDone(c.id)).length;
  const newBanner =
    newCount > 0 ? (
      <p role="status" className="recorder-new">
        {T.newWords(newCount)}
      </p>
    ) : null;

  if (phase === "checking") return message(T.wait);
  if (phase === "invalid") return message(T.badLink, T.badLinkHelp);
  if (phase === "unreachable") {
    return message(
      T.noNetwork,
      T.noNetworkHelp,
      <button type="button" className="recorder-button" onClick={() => void verify(code)}>
        {T.retry}
      </button>,
    );
  }
  if (phase === "asking") return message(T.micTitle, T.micNote);
  if (phase === "denied") {
    return message(
      T.micTitle,
      T.micRefused,
      <button type="button" className="recorder-button" onClick={() => void begin()}>
        {T.retry}
      </button>,
    );
  }
  if (phase === "welcome") {
    return shell(
      <form
        className="flex w-full flex-1 flex-col items-stretch justify-center gap-6"
        onSubmit={(e) => {
          e.preventDefault();
          void begin();
        }}
      >
        {banner}
        <h1 className="text-4xl leading-tight font-extrabold">
          {who ? T.helloName(who) : T.hello}
        </h1>
        <p className="text-2xl leading-snug font-medium">{T.intro}</p>
        {who ? null : (
          <label className="flex flex-col gap-2 text-left text-2xl font-bold">
            {T.name}
            <input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setNameHint(false);
              }}
              autoComplete="given-name"
              maxLength={40}
              enterKeyHint="go"
              className="recorder-input"
            />
          </label>
        )}
        {nameHint ? (
          <p role="alert" className="text-xl font-bold">
            {T.nameMissing}
          </p>
        ) : null}
        <button type="submit" className="recorder-button recorder-button-huge">
          {T.start}
        </button>
        <p className="text-xl leading-snug font-medium">{T.micNote}</p>
        {who ? (
          <button type="button" className="recorder-link self-center" onClick={notMe}>
            {T.notMe}
          </button>
        ) : null}
      </form>,
    );
  }

  const reviewLink = (
    <button type="button" className="recorder-link" onClick={openList}>
      {T.review}
    </button>
  );

  if (phase === "cards" && listOpen) {
    return shell(
      <>
        {newBanner}
        {banner}
        <button
          type="button"
          className="recorder-button recorder-button-huge w-full"
          onClick={resume}
        >
          {T.resume}
        </button>
        <ul className="mt-5 flex w-full flex-col gap-3">
          {cards.map((item, i) => {
            const key = pendingKey(who, item.id);
            const state = takeState({
              onServer: mine.has(item.id),
              waitingOnPhone: waitingKeys.has(key),
              sentThisVisit: localDone.has(key),
            });
            const label =
              state === "sent" ? T.recorded : state === "waiting" ? T.waitingToSend : "";
            const fresh = newIds.has(item.id);
            return (
              <li key={item.id}>
                <button
                  type="button"
                  className="recorder-row"
                  aria-label={[item.own ? T.ownTag : "", fresh ? T.isNew : "", item.prompt, label]
                    .filter(Boolean)
                    .join(", ")}
                  onClick={() => openFromList(i)}
                >
                  <span className="recorder-row-art">
                    <CardArt art={item.art} />
                  </span>
                  <span className="min-w-0 text-left text-2xl leading-tight font-extrabold">
                    {item.own ? <span className="recorder-row-new">{T.ownTag}</span> : null}
                    {fresh ? <span className="recorder-row-new">{T.isNew}</span> : null}
                    {item.prompt}
                  </span>
                  {state === "sent" ? (
                    <span className="recorder-row-check">
                      <Check aria-hidden="true" className="size-6" strokeWidth={3.5} />
                    </span>
                  ) : state === "waiting" ? (
                    <span className="recorder-row-wait">
                      <Clock aria-hidden="true" className="size-6" strokeWidth={3} />
                    </span>
                  ) : (
                    <span className="size-10" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </>,
    );
  }

  if (index === undefined) return message(T.wait);
  if (index === null || !card) {
    return shell(
      <>
        {banner}
        <div className="flex flex-1 flex-col items-center justify-center gap-6">
          <span className="recorder-check">
            <Check aria-hidden="true" className="size-20" strokeWidth={3.5} />
          </span>
          <h1 className="text-4xl leading-tight font-extrabold">{T.finished}</h1>
          <p className="text-2xl leading-snug font-medium">
            {hasWaiting ? T.keepOpen : T.canClose}
          </p>
        </div>
        {reviewLink}
      </>,
    );
  }

  const done = isDone(card.id);
  return shell(
    <>
      <div className="w-full">
        {newBanner}
        {banner}
        <p className="text-2xl font-extrabold" aria-live="polite">
          {T.progress(index + 1, total)}
        </p>
        <div
          className="recorder-progress"
          role="progressbar"
          aria-label={T.progressLabel}
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={doneCount}
        >
          <span style={{ width: `${(doneCount / total) * 100}%` }} />
        </div>
      </div>

      <div className="flex w-full flex-1 flex-col items-center justify-center gap-3 py-4">
        <div className="recorder-art">
          <CardArt key={card.id} art={card.art} eager />
        </div>
        {card.own ? (
          <p className="recorder-own">{T.ownCard}</p>
        ) : (
          <p className="text-xl font-bold">{T.say}</p>
        )}
        <p className="recorder-prompt">{card.prompt}</p>
      </div>

      <div className="flex min-h-[17rem] w-full flex-col items-center justify-center gap-4">
        {step === "saved" ? (
          <div role="status" className="flex flex-col items-center gap-3">
            <span className="recorder-check">
              <Check aria-hidden="true" className="size-20" strokeWidth={3.5} />
            </span>
            <p className="text-3xl font-extrabold">{T.saved}</p>
            <button type="button" className="recorder-link" onClick={() => void eraseCurrent("")}>
              {T.undo}
            </button>
          </div>
        ) : step === "deleting" ? (
          <p role="status" className="text-3xl font-extrabold">
            {T.wait}
          </p>
        ) : step === "confirm" ? (
          <div className="flex w-full flex-col gap-4">
            <p className="text-2xl leading-snug font-extrabold">{T.removeAsk}</p>
            <button
              type="button"
              className="recorder-button recorder-button-huge"
              onClick={() => void eraseCurrent(T.removed)}
            >
              {T.removeYes}
            </button>
            <button
              type="button"
              className="recorder-button recorder-button-quiet recorder-button-huge"
              onClick={() => setStep("idle")}
            >
              {T.removeNo}
            </button>
          </div>
        ) : step === "choose" ? (
          <div className="flex w-full flex-col gap-4">
            <p className="text-2xl leading-snug font-bold">{T.confirmHelp}</p>
            <button
              type="button"
              className="recorder-button recorder-button-ok recorder-button-huge"
              onClick={() => void keep()}
            >
              {T.good}
            </button>
            <button
              type="button"
              className="recorder-button recorder-button-quiet recorder-button-huge"
              onClick={() => {
                setTake(null);
                setStep("idle");
              }}
            >
              {T.again}
            </button>
          </div>
        ) : step === "working" || step === "playing" ? (
          <p role="status" className="flex items-center gap-3 text-3xl font-extrabold">
            <Volume2 aria-hidden="true" className="size-10" />
            {T.playback}
          </p>
        ) : (
          <>
            {done && step === "idle" ? (
              <div className="flex w-full flex-col items-center gap-3">
                <button
                  type="button"
                  className="recorder-button recorder-button-ok w-full"
                  onClick={() => void listen()}
                >
                  {T.listenMine}
                </button>
                <button
                  type="button"
                  className="recorder-button recorder-button-quiet recorder-button-small"
                  onClick={() => {
                    listenRef.current?.pause();
                    setNotice("");
                    setStep("confirm");
                  }}
                >
                  {T.remove}
                </button>
              </div>
            ) : null}
            <button
              type="button"
              className="record-button"
              data-listening={step === "listening" ? "true" : undefined}
              onClick={onMainButton}
            >
              <Mic aria-hidden="true" className="size-12" />
              <span>{step === "listening" ? T.listening : T.tapToSpeak}</span>
            </button>
            <p role="status" className="min-h-8 text-xl leading-snug font-bold">
              {step === "listening" ? "" : unheard ? T.unheard : notice}
            </p>
          </>
        )}
      </div>

      <div className="mt-2 flex w-full items-center justify-center">{reviewLink}</div>
    </>,
  );
}
