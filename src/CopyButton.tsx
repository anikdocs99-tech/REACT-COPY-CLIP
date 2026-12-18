"use client";

import {
  forwardRef,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useCopy } from "./useCopy";

export interface CopyButtonState {
  copied: boolean;
  error: Error | null;
}
export interface CopyButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "children" | "type" | "onCopy" | "onError"
> {
  /** Text passed to the clipboard when the button is clicked. */
  text: string;
  /** How long `copied` stays true after a successful copy, in milliseconds. */
  timeout?: number;
  /** Called with the copied text after a successful copy. */
  onCopy?: (text: string) => void;
  /** Called with the failure reason when a copy attempt fails. */
  onError?: (error: Error) => void;
  /** Button content, or a render function that receives the copy state. */
  children?: ReactNode | ((state: CopyButtonState) => ReactNode);
}
// Only the visually hidden live region is styled; the button itself is unstyled.
const visuallyHidden: CSSProperties = {
  position: "absolute",
  width: 1,
  height: 1,
  padding: 0,
  margin: -1,
  overflow: "hidden",
  clip: "rect(0, 0, 0, 0)",
  whiteSpace: "nowrap",
  border: 0,
};
export const CopyButton = forwardRef<HTMLButtonElement, CopyButtonProps>(
  function CopyButton(
    { text, timeout, onCopy, onError, children, onClick, disabled, ...props },
    ref,
  ) {
    const { copied, error, copy } = useCopy({ timeout, onCopy, onError });
    function handleClick(event: MouseEvent<HTMLButtonElement>) {
      onClick?.(event);
      if (!disabled && !event.defaultPrevented) void copy(text);
    }

    const content =
      typeof children === "function"
        ? children({ copied, error })
        : (children ?? (error ? "Try again" : copied ? "Copied" : "Copy"));
    const announcement = copied ? "Copied" : error ? "Copy failed" : "";

    return (
      <>
        <button
          {...props}
          ref={ref}
          type="button"
          disabled={disabled}
          data-copied={copied ? "true" : "false"}
          onClick={handleClick}
        >
          {content}
        </button>
        <span role="status" aria-live="polite" aria-atomic="true" style={visuallyHidden}>
          {announcement}
        </span>
      </>
    );
  },
);

CopyButton.displayName = "CopyButton";
