"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyWithError } from "./copyToClipboard";

export interface UseCopyOptions {
  /** How long `copied` stays true after a successful copy, in milliseconds. */
  timeout?: number;
  /** Called with the copied text after a successful copy. */
  onCopy?: (text: string) => void;
  /** Called with the failure reason when a copy attempt fails. */
  onError?: (error: Error) => void;
}
export interface UseCopyResult {
  copy: (text: string) => Promise<boolean>;
  copied: boolean;
  error: Error | null;
  reset: () => void;
}
const DEFAULT_TIMEOUT = 2000;

export function useCopy(options: UseCopyOptions = {}): UseCopyResult {
  const { timeout = DEFAULT_TIMEOUT, onCopy, onError } = options;
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestRef = useRef(0);
  const mountedRef = useRef(true);
  const optionsRef = useRef({ timeout, onCopy, onError });
  // Keep options fresh without changing the identity of `copy` or `reset`.
  useEffect(() => {
    optionsRef.current = { timeout, onCopy, onError };
  });

  const reset = useCallback(() => {
    requestRef.current += 1; // Ignore any copy still in flight.
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
    setCopied(false);
    setError(null);
  }, []);
  const copy = useCallback(async (text: string): Promise<boolean> => {
    if (!mountedRef.current) return false;
    requestRef.current += 1;
    const request = requestRef.current;
    if (timerRef.current !== null) clearTimeout(timerRef.current);
    timerRef.current = null;
    setCopied(false);
    setError(null);

    const failure = await copyWithError(text);
    if (!mountedRef.current || request !== requestRef.current) return failure === null;

    if (failure) {
      setError(failure);
      optionsRef.current.onError?.(failure);
      return false;
    }

    setCopied(true);
    timerRef.current = setTimeout(() => {
      if (mountedRef.current && request === requestRef.current) {
        setCopied(false);
        timerRef.current = null;
      }
    }, optionsRef.current.timeout);
    optionsRef.current.onCopy?.(text);
    return true;
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  return { copy, copied, error, reset };
}
