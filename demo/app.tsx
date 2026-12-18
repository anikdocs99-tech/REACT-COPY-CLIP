import { useCallback, useRef, useState, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { CopyButton, copyToClipboard, useCopy } from "../dist/index.js";
import pkg from "../package.json";

type EventKind = "success" | "error" | "info";

interface PlaygroundEvent {
  id: number;
  kind: EventKind;
  message: string;
  time: string;
}

interface LogFn {
  (kind: EventKind, message: string, copiedText?: string): void;
}

function CopyIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
      <rect
        x="8"
        y="8"
        width="11"
        height="11"
        rx="2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
      <path
        d="m5 12.5 4.2 4.2L19 6.8"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function FailureIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="2" />
      <path
        d="m9 9 6 6m0-6-6 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function shorten(text: string, length = 44): string {
  return text.length > length ? `${text.slice(0, length - 1)}…` : text;
}

function Card({
  number,
  title,
  description,
  children,
  wide = false,
}: {
  number: string;
  title: string;
  description: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <section className={wide ? "card wide" : "card"}>
      <div className="card-heading">
        <span className="card-number">{number}</span>
        <div>
          <h2>{title}</h2>
          <p>{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function CopyButtonDemo({ log }: { log: LogFn }) {
  return (
    <Card
      number="01"
      title="CopyButton"
      description="Render-function child, data-copied styling, and the polite live region."
    >
      <div className="command-row">
        <code>npm install react-copy-clip</code>
        <CopyButton
          className="button primary"
          text="npm install react-copy-clip"
          onCopy={(text) => log("success", `CopyButton copied “${shorten(text)}”`, text)}
        >
          {({ copied }) => (
            <>
              {copied ? <CheckIcon /> : <CopyIcon />}
              {copied ? "Copied!" : "Copy install command"}
            </>
          )}
        </CopyButton>
      </div>
      <p className="hint">
        The label, icon, and <code>data-copied</code> attribute update together, then
        reset after 2 seconds.
      </p>
    </Card>
  );
}

function HookDemo({ log }: { log: LogFn }) {
  const [value, setValue] = useState("Hello from react-copy-clip 👋");
  const { copy, copied, error, reset } = useCopy({
    timeout: 2500,
    onCopy: (text) => log("success", `useCopy copied “${shorten(text)}”`, text),
    onError: (failure) =>
      log("error", `useCopy failed: ${failure.name}: ${failure.message}`),
  });

  async function copyWithSimulatedFailure() {
    const previousClipboard = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    const previousExecCommand = document.execCommand;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () =>
          Promise.reject(
            new DOMException("Simulated clipboard denial", "NotAllowedError"),
          ),
      },
    });
    document.execCommand = () => false;
    try {
      await copy("This copy is intentionally blocked");
    } finally {
      if (previousClipboard) {
        Object.defineProperty(navigator, "clipboard", previousClipboard);
      } else {
        Reflect.deleteProperty(navigator, "clipboard");
      }
      document.execCommand = previousExecCommand;
    }
  }

  return (
    <Card
      number="02"
      title="useCopy hook"
      description="Custom text, custom UI, and a controlled way to inspect the error state."
    >
      <label className="field-label" htmlFor="hook-value">
        Text to copy
      </label>
      <input
        id="hook-value"
        className="text-input"
        value={value}
        onChange={(event) => {
          setValue(event.target.value);
          reset();
        }}
        placeholder="Type something to copy"
      />
      <div className="button-row">
        <button
          className="button secondary"
          type="button"
          onClick={() => void copy(value)}
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? "Copied!" : error ? "Try again" : "Copy with hook"}
        </button>
        <button
          className="button ghost"
          type="button"
          onClick={() => void copyWithSimulatedFailure()}
        >
          <FailureIcon />
          Simulate failure
        </button>
      </div>
      <div className="state-row">
        <span className={copied ? "pill pill-success" : "pill"}>
          copied: <strong>{String(copied)}</strong>
        </span>
        <span className={error ? "pill pill-error" : "pill"}>
          error: <strong>{error ? error.name : "null"}</strong>
        </span>
        <button className="text-button" type="button" onClick={reset}>
          reset()
        </button>
      </div>
      {error ? (
        <div className="inline-error" role="alert">
          <strong>Copy failed.</strong> {error.message}
        </div>
      ) : null}
    </Card>
  );
}

const codeSnippet = `const { copy, copied, error } = useCopy({ timeout: 2500 });`;

function MoreWaysDemo({ log }: { log: LogFn }) {
  const [directResult, setDirectResult] = useState<"idle" | "true" | "false">("idle");

  async function copyDirectly() {
    const text = "Copied with copyToClipboard()";
    const ok = await copyToClipboard(text);
    setDirectResult(ok ? "true" : "false");
    if (ok) {
      log("success", `copyToClipboard() returned true`, text);
    } else {
      log("error", "copyToClipboard() returned false");
    }
  }

  return (
    <Card
      number="03"
      title="Snippet and helper"
      description="A code-block pattern plus the standalone copyToClipboard() helper."
    >
      <div className="code-block">
        <div className="code-block-bar">
          <span>TSX</span>
          <CopyButton
            className="button tiny"
            text={codeSnippet}
            onCopy={(text) =>
              log("success", `Code snippet copied (${text.length} chars)`, text)
            }
          >
            {({ copied }) => (copied ? "Copied!" : "Copy snippet")}
          </CopyButton>
        </div>
        <pre>
          <code>{codeSnippet}</code>
        </pre>
      </div>
      <div className="button-row helper-row">
        <button
          className="button ghost"
          type="button"
          onClick={() => void copyDirectly()}
        >
          Call copyToClipboard()
        </button>
        <span className={directResult === "false" ? "pill pill-error" : "pill"}>
          returned: <strong>{directResult}</strong>
        </span>
      </div>
    </Card>
  );
}

function PasteCheck() {
  const [pasted, setPasted] = useState("");

  return (
    <Card
      number="04"
      title="Verify the clipboard"
      description="Paste here with Ctrl+V (Windows/Linux) or ⌘V (macOS). Nothing leaves your browser."
    >
      <label className="field-label" htmlFor="paste-check">
        Paste target
      </label>
      <textarea
        id="paste-check"
        className="text-area"
        value={pasted}
        onChange={(event) => setPasted(event.target.value)}
        placeholder="Click in this box, then paste…"
        rows={4}
      />
      <div className="paste-status">
        {pasted.length === 0 ? (
          <span>Nothing pasted yet.</span>
        ) : (
          <>
            <CheckIcon />
            <span>
              Pasted <strong>{pasted.length}</strong>{" "}
              {pasted.length === 1 ? "character" : "characters"}.
            </span>
          </>
        )}
      </div>
    </Card>
  );
}

function EventLog({ events }: { events: PlaygroundEvent[] }) {
  return (
    <Card
      number="05"
      title="Event log"
      description="Successes, failures, and callback activity from this browser session."
      wide
    >
      <div className="log" aria-live="polite">
        {events.length === 0 ? (
          <p className="log-empty">No copy attempts yet. Start with step 01 above.</p>
        ) : (
          events.map((event) => (
            <div className={`log-row log-${event.kind}`} key={event.id}>
              <span className="log-dot" aria-hidden="true" />
              <span className="log-message">{event.message}</span>
              <time>{event.time}</time>
            </div>
          ))
        )}
      </div>
    </Card>
  );
}

function App() {
  const nextId = useRef(0);
  const [events, setEvents] = useState<PlaygroundEvent[]>([]);

  const log = useCallback<LogFn>((kind, message, _copiedText) => {
    void _copiedText;
    nextId.current += 1;
    const event: PlaygroundEvent = {
      id: nextId.current,
      kind,
      message,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      }),
    };
    setEvents((current) => [event, ...current].slice(0, 7));
  }, []);

  const clipboardReady =
    typeof navigator !== "undefined" && !!navigator.clipboard?.writeText;
  const secureContext = typeof window !== "undefined" && window.isSecureContext;

  return (
    <div className="page">
      <header className="hero">
        <div className="brand-mark" aria-hidden="true">
          <CopyIcon />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">Local build · v{pkg.version}</p>
          <h1>
            react-copy-clip <span>playground</span>
          </h1>
          <p className="lede">
            Click a button, paste into the verification box, and watch the state and
            callbacks respond. This page is running the built package from your workspace.
          </p>
        </div>
        <div className="env-pills" aria-label="Browser environment">
          <span className={secureContext ? "env-pill ok" : "env-pill warn"}>
            <span className="env-dot" aria-hidden="true" />
            {secureContext ? "Secure context" : "Not a secure context"}
          </span>
          <span className={clipboardReady ? "env-pill ok" : "env-pill warn"}>
            <span className="env-dot" aria-hidden="true" />
            {clipboardReady ? "Clipboard API available" : "Legacy fallback only"}
          </span>
        </div>
      </header>

      <div className="steps" aria-label="Suggested test flow">
        <div className="step">
          <span>1</span> Click <strong>Copy install command</strong>.
        </div>
        <div className="step">
          <span>2</span> Paste into <strong>Verify the clipboard</strong>.
        </div>
        <div className="step">
          <span>3</span> Click <strong>Simulate failure</strong> to see error handling.
        </div>
      </div>

      <main className="grid">
        <CopyButtonDemo log={log} />
        <HookDemo log={log} />
        <MoreWaysDemo log={log} />
        <PasteCheck />
        <EventLog events={events} />
      </main>

      <footer>
        <span>
          Headless by design. This demo’s layout and styling are local to the preview.
        </span>
        <span>
          Built files: <code>dist/index.js</code> + <code>dist/index.cjs</code>
        </span>
      </footer>
    </div>
  );
}

const container = document.getElementById("root");
if (container) {
  createRoot(container).render(<App />);
}
