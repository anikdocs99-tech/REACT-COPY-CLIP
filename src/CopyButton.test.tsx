import { createRef, type MouseEvent as ReactMouseEvent } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CopyButton } from "./CopyButton";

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

let writeText: ReturnType<typeof mockClipboard>;

beforeEach(() => {
  vi.useFakeTimers();
  writeText = mockClipboard();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("CopyButton", () => {
  it("renders a render-function child and updates data-copied", async () => {
    const onCopy = vi.fn();
    render(
      <CopyButton text="npm i react-copy-clip" onCopy={onCopy}>
        {({ copied }) => (copied ? "Copied!" : "Copy")}
      </CopyButton>,
    );
    const button = screen.getByRole("button", { name: "Copy" });
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("data-copied", "false");

    fireEvent.click(button);
    await act(async () => {});

    expect(writeText).toHaveBeenCalledWith("npm i react-copy-clip");
    expect(onCopy).toHaveBeenCalledWith("npm i react-copy-clip");
    expect(button).toHaveTextContent("Copied!");
    expect(button).toHaveAttribute("data-copied", "true");

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(button).toHaveTextContent("Copy");
    expect(button).toHaveAttribute("data-copied", "false");
  });

  it("forwards native button props, onClick, and a ref", async () => {
    const ref = createRef<HTMLButtonElement>();
    const onClick = vi.fn();
    render(
      <CopyButton
        ref={ref}
        text="hello"
        id="copy-id"
        className="custom"
        aria-label="Copy value"
        onClick={onClick}
      />,
    );
    const button = screen.getByRole("button", { name: "Copy value" });

    expect(button).toBe(ref.current);
    expect(button).toHaveAttribute("type", "button");
    expect(button).toHaveAttribute("id", "copy-id");
    expect(button).toHaveClass("custom");
    expect(button).toHaveTextContent("Copy");

    fireEvent.click(button);
    await act(async () => {});

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith("hello");
    expect(button).toHaveTextContent("Copied");
  });

  it("lets onClick prevent the copy with preventDefault", async () => {
    const onClick = vi.fn((event: ReactMouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
    });
    render(<CopyButton text="hello" onClick={onClick} />);

    fireEvent.click(screen.getByRole("button"));
    await act(async () => {});

    expect(onClick).toHaveBeenCalledTimes(1);
    expect(writeText).not.toHaveBeenCalled();
    expect(screen.getByRole("button")).toHaveAttribute("data-copied", "false");
  });

  it("does not copy while disabled", async () => {
    render(<CopyButton text="hello" disabled />);

    fireEvent.click(screen.getByRole("button"));
    await act(async () => {});

    expect(writeText).not.toHaveBeenCalled();
  });

  it("announces success in a visually hidden, polite live region", async () => {
    render(<CopyButton text="hello" />);
    const button = screen.getByRole("button", { name: "Copy" });
    const status = screen.getByRole("status");

    expect(status).toHaveAttribute("aria-live", "polite");
    expect(status).toHaveTextContent(/^$/);
    expect(status).toHaveStyle({ position: "absolute", overflow: "hidden" });
    expect(button).not.toContainElement(status);

    fireEvent.click(button);
    await act(async () => {});
    expect(status).toHaveTextContent(/^Copied$/);

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(status).toHaveTextContent(/^$/);
  });

  it("passes the error to children and announces failure", async () => {
    const failure = new Error("Denied");
    const onError = vi.fn();
    writeText.mockRejectedValue(failure);
    render(
      <CopyButton text="hello" onError={onError}>
        {({ copied, error }) =>
          error ? `Failed: ${error.message}` : copied ? "Copied!" : "Copy"
        }
      </CopyButton>,
    );
    const button = screen.getByRole("button", { name: "Copy" });

    fireEvent.click(button);
    await act(async () => {});

    expect(button).toHaveTextContent("Failed: Denied");
    expect(button).toHaveAttribute("data-copied", "false");
    expect(onError).toHaveBeenCalledWith(failure);
    expect(screen.getByRole("status")).toHaveTextContent(/^Copy failed$/);
  });
});
