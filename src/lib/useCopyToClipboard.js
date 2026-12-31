import { useState, useRef, useCallback, useEffect } from "react";

export function useCopyToClipboard(resetMs = 1600) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    clearTimer();
    setCopied(false);
  }, [clearTimer]);

  const copy = useCallback(
    async (text) => {
      clearTimer();
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        timerRef.current = setTimeout(() => {
          setCopied(false);
          timerRef.current = null;
        }, resetMs);
        return true;
      } catch {
        setCopied(false);
        return false;
      }
    },
    [clearTimer, resetMs]
  );

  useEffect(() => clearTimer, [clearTimer]);

  return { copied, copy, reset };
}
