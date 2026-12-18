import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { copyToClipboard } from "./copyToClipboard";

function setClipboard(value: unknown) {
  Object.defineProperty(navigator, "clipboard", { value, configurable: true });
}

function setExecCommand(value: unknown) {
  Object.defineProperty(document, "execCommand", { value, configurable: true });
}

beforeEach(() => {
  setClipboard(undefined);
  setExecCommand(vi.fn(() => false));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe("copyToClipboard", () => {
  it("uses the Clipboard API when it is available", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    const execCommand = vi.fn(() => true);
    setClipboard({ writeText });
    setExecCommand(execCommand);

    await expect(copyToClipboard("hello")).resolves.toBe(true);

    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(execCommand).not.toHaveBeenCalled();
  });

  it("falls back to a temporary textarea when the Clipboard API is missing", async () => {
    let fallbackValue: string | null = null;
    let fallbackWasReadonly = false;
    const execCommand = vi.fn(() => {
      const textarea = document.querySelector("textarea");
      fallbackValue = textarea?.value ?? null;
      fallbackWasReadonly = textarea?.hasAttribute("readonly") ?? false;
      return true;
    });
    setExecCommand(execCommand);

    await expect(copyToClipboard("legacy")).resolves.toBe(true);

    expect(execCommand).toHaveBeenCalledWith("copy");
    expect(fallbackValue).toBe("legacy");
    expect(fallbackWasReadonly).toBe(true);
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("uses the fallback when the Clipboard API rejects", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    const execCommand = vi.fn(() => true);
    setClipboard({ writeText });
    setExecCommand(execCommand);

    await expect(copyToClipboard("recovered")).resolves.toBe(true);
    expect(execCommand).toHaveBeenCalledWith("copy");
  });

  it("returns false and cleans up when both paths fail", async () => {
    const writeText = vi.fn().mockRejectedValue(new Error("Permission denied"));
    setClipboard({ writeText });
    setExecCommand(
      vi.fn(() => {
        throw new Error("execCommand blocked");
      }),
    );

    await expect(copyToClipboard("nope")).resolves.toBe(false);
    expect(document.querySelector("textarea")).toBeNull();
  });

  it("never rejects when accessing the Clipboard API throws", async () => {
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      get() {
        throw new Error("Blocked by policy");
      },
    });

    await expect(copyToClipboard("safe")).resolves.toBe(false);
  });
});
