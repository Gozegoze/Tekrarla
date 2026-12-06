import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { familyPhotoUrl, isFamilyFile, type FamilyCard } from "@/lib/family";
import { getFamilyToken, listFamily } from "@/lib/family.functions";
import { recordingUrl, type RecordingRow } from "@/lib/recordings";

const TOKEN_KEY = "tekrarla:family-token";
const CODE_KEY = "tekrarla:recording-code";

function stored(key: string): string {
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}
function storeToken(token: string) {
  try {
    if (token) window.localStorage.setItem(TOKEN_KEY, token);
    else window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // kept for this visit only
  }
}

// Private files already downloaded on this device, by address.
const blobs = new Map<string, Promise<string | null>>();

/** Downloads a photo or a family recording with the token, as an address this page can show. */
function privateFile(url: string): Promise<string | null> {
  let pending = blobs.get(url);
  if (!pending) {
    pending = fetch(url, { headers: { Authorization: `Bearer ${stored(TOKEN_KEY)}` } })
      .then((response) => (response.ok ? response.blob() : Promise.reject(new Error("private"))))
      .then((blob) => URL.createObjectURL(blob))
      .catch(() => {
        blobs.delete(url);
        return null;
      });
    blobs.set(url, pending);
  }
  return pending;
}

/** An address that plays a recording: family recordings are fetched with the token first. */
export function playableRecording(filePath: string): Promise<string | null> {
  const url = recordingUrl(filePath);
  return isFamilyFile(filePath) ? privateFile(url) : Promise.resolve(url);
}

/**
 * The family cards, for a device that holds the family token. A device gets the token the
 * first time it knows the secret code (parent screen or recording link). Without it, nothing.
 */
export function useFamily(code?: string) {
  const [cards, setCards] = useState<FamilyCard[]>([]);
  const [rows, setRows] = useState<RecordingRow[]>([]);
  // Photos downloaded so far: photo path to an address this page can show.
  const [photos, setPhotos] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"loading" | "ready" | "none">("loading");
  const ask = useServerFn(getFamilyToken);
  const list = useServerFn(listFamily);

  const reload = useCallback(async () => {
    try {
      let token = stored(TOKEN_KEY);
      let result = token ? await list({ data: { token } }) : null;
      if (!result?.ok) {
        // No token, or the secret code changed since: a device that knows the code gets one.
        const known = code || stored(CODE_KEY);
        const issued = known ? await ask({ data: { code: known } }) : null;
        token = issued?.ok ? issued.token : "";
        storeToken(token);
        result = token ? await list({ data: { token } }) : null;
      }
      if (!result?.ok) {
        setCards([]);
        setRows([]);
        return setStatus("none");
      }
      setCards(result.cards);
      setRows(result.recordings);
      setStatus("ready");
    } catch {
      // Without them the app still works with its other cards.
      setStatus("none");
    }
  }, [ask, list, code]);

  useEffect(() => {
    void reload();
  }, [reload]);

  useEffect(() => {
    let live = true;
    for (const card of cards) {
      const path = card.photo_path;
      if (!path) continue;
      void privateFile(familyPhotoUrl(path)).then((url) => {
        if (live && url) setPhotos((prev) => (prev[path] === url ? prev : { ...prev, [path]: url }));
      });
    }
    return () => {
      live = false;
    };
  }, [cards]);

  return useMemo(
    () => ({ cards, rows, photos, status, reload }),
    [cards, rows, photos, status, reload],
  );
}
