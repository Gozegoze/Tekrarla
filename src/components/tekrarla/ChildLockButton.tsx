import { useEffect, useRef, useState } from "react";
import { Lock } from "lucide-react";

const HOLD_MS = 2000;

/** Small corner button: the parent holds it for 2 seconds to leave "Mode enfant". */
export function ChildLockButton({
  onUnlock,
  label,
  holdingLabel,
}: {
  onUnlock: () => void;
  label: string;
  holdingLabel: string;
}) {
  const [holding, setHolding] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    setHolding(false);
  };
  const start = () => {
    if (timer.current) return;
    setHolding(true);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHolding(false);
      onUnlock();
    }, HOLD_MS);
  };

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <div className="fixed top-2 right-2 z-40 flex items-center gap-2">
      {holding ? (
        <span role="status" className="rounded-full bg-paper px-3 py-1 text-sm font-bold text-ink shadow-md">
          {holdingLabel}
        </span>
      ) : null}
      <button
        type="button"
        aria-label={label}
        data-holding={holding ? "true" : undefined}
        className="lock-button"
        onPointerDown={start}
        onPointerUp={cancel}
        onPointerLeave={cancel}
        onPointerCancel={cancel}
        onContextMenu={(e) => e.preventDefault()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !e.repeat) start();
        }}
        onKeyUp={cancel}
        onBlur={cancel}
      >
        <svg viewBox="0 0 44 44" className="lock-ring" aria-hidden="true">
          <circle cx="22" cy="22" r="19" pathLength="100" />
        </svg>
        <Lock aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
