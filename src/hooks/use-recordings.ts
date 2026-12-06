import { useCallback, useEffect, useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listRecordings } from "@/lib/recordings.functions";
import { contributorNames, voicesByCard, type RecordingRow } from "@/lib/recordings";

export type RecordingsStatus = "loading" | "ready" | "error";

/** The recorded voices of every card, and who recorded, as listed by the server. */
export function useRecordings() {
  const [rows, setRows] = useState<RecordingRow[]>([]);
  const [status, setStatus] = useState<RecordingsStatus>("loading");

  const list = useServerFn(listRecordings);

  const reload = useCallback(async () => {
    try {
      setRows(await list());
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [list]);

  useEffect(() => {
    void reload();
  }, [reload]);

  const voices = useMemo(() => voicesByCard(rows), [rows]);
  const names = useMemo(() => contributorNames(rows), [rows]);

  return { rows, voices, names, status, reload };
}
