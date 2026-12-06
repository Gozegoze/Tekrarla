import { useCallback, useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import type { RecorderEvent } from "@/lib/activity";
import { listActivity } from "@/lib/custom-cards.functions";

/** What happened on the recording page, for a device that knows the secret code. */
export function useActivity(code: string, onBadCode: () => void) {
  const list = useServerFn(listActivity);
  const [events, setEvents] = useState<RecorderEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  const reload = useCallback(async () => {
    setStatus("loading");
    try {
      const result = await list({ data: { code } });
      if (!result.ok) return onBadCode();
      setEvents(result.events);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }, [list, code, onBadCode]);
  useEffect(() => {
    void reload();
  }, [reload]);

  return { events, status, reload };
}
