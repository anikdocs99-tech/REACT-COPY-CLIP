import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCopy } from "./useCopy";

function mockClipboard() {
  const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  Object.defineProperty(navigator, "clipboard", {
    value: { writeText },
    configurable: true,
  });
  Object.defineProperty(document, "execCommand", {
    value: vi.fn(() => false),
    configurable: true,
  });
  return writeText;
}

beforeEach(() => {
  mockClipboard();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("useCopy", () => {
  it("copies text and exposes success state and callbacks", async () => {
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    const onError = vi.fn();
    const { result } = renderHook(() => useCopy({ onCopy, onError }));

    let succeeded = false;
    await act(async () => {
      succeeded = await result.current.copy("hello");
    });

    expect(succeeded).toBe(true);
    expect(result.current.copied).toBe(true);
    expect(result.current.error).toBeNull();
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(onCopy).toHaveBeenCalledWith("hello");
    expect(onError).not.toHaveBeenCalled();
  });

  it("resets copied after the timeout", async () => {
    vi.useFakeTimers();
    mockClipboard();
    const { result } = renderHook(() => useCopy({ timeout: 1000 }));

    await act(async () => {
      await result.current.copy("hello");
    });
    expect(result.current.copied).toBe(true);

    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(result.current.copied).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.copied).toBe(false);
  });

  it("restarts the timer on repeated copies", async () => {
    vi.useFakeTimers();
    const writeText = mockClipboard();
    const onCopy = vi.fn();
    const { result } = renderHook(() => useCopy({ timeout: 1000, onCopy }));

    await act(async () => {
      await result.current.copy("first");
    });
    act(() => {
      vi.advanceTimersByTime(900);
    });

    await act(async () => {
      await result.current.copy("second");
    });
    expect(writeText).toHaveBeenNthCalledWith(2, "second");
    expect(result.current.copied).toBe(true);

    act(() => {
      vi.advanceTimersByTime(999);
    });
    expect(result.current.copied).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.copied).toBe(false);
    expect(onCopy.mock.calls).toEqual([["first"], ["second"]]);
  });

  it("keeps copy and reset stable while using the latest timeout", async () => {
    vi.useFakeTimers();
    mockClipboard();
    const { result, rerender } = renderHook(({ timeout }) => useCopy({ timeout }), {
      initialProps: { timeout: 1000 },
    });
    const firstCopy = result.current.copy;
    const firstReset = result.current.reset;

    rerender({ timeout: 500 });
    expect(result.current.copy).toBe(firstCopy);
    expect(result.current.reset).toBe(firstReset);

    await act(async () => {
      await result.current.copy("hello");
    });
    act(() => {
      vi.advanceTimersByTime(499);
    });
    expect(result.current.copied).toBe(true);
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(result.current.copied).toBe(false);
  });

  it("clears state and the pending timer on reset", async () => {
    vi.useFakeTimers();
    mockClipboard();
    const { result } = renderHook(() => useCopy({ timeout: 1000 }));

    await act(async () => {
      await result.current.copy("hello");
    });
    expect(vi.getTimerCount()).toBe(1);

    act(() => {
      result.current.reset();
    });
    expect(result.current.copied).toBe(false);
    expect(result.current.error).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("exposes the copy error and calls onError when both paths fail", async () => {
    const writeText = mockClipboard();
    const failure = new Error("Clipboard blocked");
    writeText.mockRejectedValue(failure);
    const onCopy = vi.fn();
    const onError = vi.fn();
    const { result } = renderHook(() => useCopy({ onCopy, onError }));

    let succeeded = true;
    await act(async () => {
      succeeded = await result.current.copy("secret");
    });

    expect(succeeded).toBe(false);
    expect(result.current.copied).toBe(false);
    expect(result.current.error).toBe(failure);
    expect(onCopy).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledWith(failure);

    act(() => {
      result.current.reset();
    });
    expect(result.current.error).toBeNull();
  });

  it("clears its timer on unmount", async () => {
    vi.useFakeTimers();
    mockClipboard();
    const { result, unmount } = renderHook(() => useCopy({ timeout: 1000 }));

    await act(async () => {
      await result.current.copy("hello");
    });
    expect(vi.getTimerCount()).toBe(1);

    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("does not update state or fire callbacks after unmount", async () => {
    const writeText = mockClipboard();
    let resolveWrite: (() => void) | undefined;
    writeText.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveWrite = resolve;
        }),
    );
    const onCopy = vi.fn();
    const onError = vi.fn();
    const consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
    const { result, unmount } = renderHook(() => useCopy({ onCopy, onError }));

    let pending: Promise<boolean> | undefined;
    act(() => {
      pending = result.current.copy("late");
    });
    unmount();
    await act(async () => {
      resolveWrite?.();
      await expect(pending).resolves.toBe(true);
    });

    expect(onCopy).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
  });
});
