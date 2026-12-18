const FALLBACK_ERROR = "Unable to copy to clipboard.";
/** Convert an unknown rejection reason into an Error the hook can expose. */
function toError(reason: unknown): Error {
  if (reason instanceof Error) return reason;
  return new Error(typeof reason === "string" ? reason : FALLBACK_ERROR);
}
/** Legacy copy path for browsers without a usable async Clipboard API. */
function fallbackCopy(text: string): boolean {
  let textarea: HTMLTextAreaElement | null = null;
  let previousFocus: Element | null = null;

  try {
    if (typeof document === "undefined" || !document.body) return false;

    textarea = document.createElement("textarea");
    previousFocus = document.activeElement;
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.tabIndex = -1;
    Object.assign(textarea.style, {
      position: "fixed",
      top: "0",
      left: "-9999px",
      opacity: "0",
      pointerEvents: "none",
      fontSize: "16px",
    });

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length); // Required by some iOS versions.
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    textarea?.remove();
    if (previousFocus instanceof HTMLElement) {
      try {
        previousFocus.focus();
      } catch {
        // Restoring focus is best-effort and must not change the copy result.
      }
    }
  }
}

/** Internal helper for `useCopy`; resolves to null on success or an Error on failure. */
export async function copyWithError(text: string): Promise<Error | null> {
  let apiError: unknown;

  try {
    const clipboard = typeof navigator === "undefined" ? undefined : navigator.clipboard;
    if (clipboard && typeof clipboard.writeText === "function") {
      try {
        await clipboard.writeText(text);
        return null;
      } catch (error) {
        apiError = error;
      }
    }
  } catch (error) {
    apiError = error;
  }

  // A rejected Clipboard API call may still be recoverable through execCommand.
  if (fallbackCopy(text)) return null;
  return apiError === undefined ? new Error(FALLBACK_ERROR) : toError(apiError);
}

/** Copy text to the clipboard. Never rejects; resolves to whether copying worked. */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    return (await copyWithError(text)) === null;
  } catch {
    return false;
  }
}
