# react-copy-clip

**A tiny TypeScript copy-to-clipboard hook and button component for React, with built-in "copied" state and SSR safety.**

[![npm version](https://img.shields.io/npm/v/react-copy-clip.svg)](https://www.npmjs.com/package/react-copy-clip)
[![bundle size](https://img.shields.io/bundlephobia/minzip/react-copy-clip.svg)](https://bundlephobia.com/package/react-copy-clip)
[![npm downloads](https://img.shields.io/npm/dm/react-copy-clip.svg)](https://www.npmjs.com/package/react-copy-clip)
[![types](https://img.shields.io/npm/types/react-copy-clip.svg)](https://www.npmjs.com/package/react-copy-clip)
[![license](https://img.shields.io/npm/l/react-copy-clip.svg)](./LICENSE)
[![CI](https://github.com/anikdocs99-tech/REACT-COPY-CLIP/actions/workflows/ci.yml/badge.svg)](https://github.com/anikdocs99-tech/REACT-COPY-CLIP/actions/workflows/ci.yml)

## Demo

<p align="center">
  <img
    src="https://raw.githubusercontent.com/anikdocs99-tech/REACT-COPY-CLIP/main/assets/demo.gif"
    alt="react-copy-clip demo"
    width="800"
    style="display: block; max-width: 100%; height: auto; margin: 0 auto;"
  />
</p>

## Why react-copy-clip?

Clipboard access looks simple until browser permissions, secure contexts, legacy
fallbacks, reset timers, rapid clicks, unmounts, and server rendering are involved.
`react-copy-clip` keeps those details in one small, typed package:

- It uses the modern `navigator.clipboard.writeText` API when available.
- It gives you a ready-made `copied` state and timer instead of making every
  component reimplement them.
- It offers both a hook for custom interfaces and an unstyled button component
  for the common case.
- It is written in strict TypeScript and ships declarations for ESM and CommonJS.
- It is safe to render on the server and import in Next.js App Router projects.

## Features

- `useCopy` hook with `copy`, `copied`, `error`, and `reset`
- Stable `copy` and `reset` function identities
- Automatic reset after a configurable timeout, plus cleanup on repeated copies
  and unmount
- Optional `onCopy` and `onError` callbacks
- `CopyButton` with render-function children, native prop forwarding, and a
  forwarded ref
- `data-copied="true|false"` for styling without a built-in theme
- A visually hidden `aria-live="polite"` announcement for assistive technology
- Clipboard API fallback using a temporary textarea and `document.execCommand`
- Zero runtime dependencies; React 18 and 19 are supported peer dependencies
- ESM, CommonJS, and `.d.ts` outputs with a `"use client"` banner
- No styles, colors, or icons bundled for the button

## Install

```bash
npm install react-copy-clip
```

```bash
yarn add react-copy-clip
```

```bash
pnpm add react-copy-clip
```

```bash
bun add react-copy-clip
```

Your app supplies React. `react` is the package's only peer dependency, with a
supported range of `^18 || ^19`. There are no runtime dependencies of its own.

## Quick start

### Hook

```tsx
// CopyInstallCommand.tsx
"use client";

import { useCopy } from "react-copy-clip";

export function CopyInstallCommand() {
  const { copy, copied, error, reset } = useCopy({ timeout: 2000 });

  return (
    <div>
      <button type="button" onClick={() => void copy("npm i react-copy-clip")}>
        {copied ? "Copied!" : error ? "Try again" : "Copy"}
      </button>
      {error ? (
        <button type="button" onClick={reset}>
          Dismiss error
        </button>
      ) : null}
    </div>
  );
}
```

`copy(text)` resolves to `true` when the copy succeeds and `false` when it fails.
The failure is also available as `error`.

### Button

```tsx
// InstallButton.tsx
"use client";

import { CopyButton } from "react-copy-clip";

export function InstallButton() {
  return (
    <CopyButton text="npm i react-copy-clip">
      {({ copied }) => (copied ? "Copied!" : "Copy")}
    </CopyButton>
  );
}
```

The button renders with `type="button"`, sets `data-copied`, and includes a
screen-reader announcement. Without children it displays `Copy`, then `Copied`
after a successful copy and `Try again` after a failure.

## API reference

### `useCopy(options?)`

```ts
const { copy, copied, error, reset } = useCopy({ timeout: 2000 });
```

#### Options

| Option    | Type                     | Default | Description                                                 |
| --------- | ------------------------ | ------- | ----------------------------------------------------------- |
| `timeout` | `number`                 | `2000`  | Milliseconds `copied` stays `true` after a successful copy. |
| `onCopy`  | `(text: string) => void` | none    | Called with the copied text after a successful copy.        |
| `onError` | `(error: Error) => void` | none    | Called with the failure reason when a copy attempt fails.   |

The latest option values are read at copy time. Changing `onCopy`, `onError`, or
`timeout` does not change the identity of `copy` or `reset`.

#### Return values

| Property | Type                                 | Description                                                                                                               |
| -------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| `copy`   | `(text: string) => Promise<boolean>` | Copies `text`. Resolves to `true` on success and `false` on failure. The identity is stable.                              |
| `copied` | `boolean`                            | `true` after a successful copy until the timeout expires, `reset()` is called, or another copy attempt starts.            |
| `error`  | `Error \| null`                      | The failure reason from the latest copy attempt, or `null` when there is no error.                                        |
| `reset`  | `() => void`                         | Clears `copied` and `error`, cancels the reset timer, and makes any in-flight copy attempt stale. The identity is stable. |

Each call to `copy` clears the previous reset timer and state before starting.
Only the most recent copy attempt can update state or invoke callbacks. Pending
work is ignored after `reset()` or unmount, and the timer is cleared on unmount.

`useCopy` never reads `window`, `navigator`, or `document` during render.

### `<CopyButton />`

```tsx
<CopyButton text="npm i react-copy-clip" timeout={2000}>
  {({ copied, error }) => (copied ? "Copied!" : error ? "Retry" : "Copy")}
</CopyButton>
```

`CopyButton` is built on `useCopy` and renders an unstyled
`<button type="button">`. It forwards a ref to that button.

| Prop       | Type                                                                             | Default  | Description                                                                                                                                     |
| ---------- | -------------------------------------------------------------------------------- | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `text`     | `string`                                                                         | required | The text copied when the button is clicked.                                                                                                     |
| `timeout`  | `number`                                                                         | `2000`   | Milliseconds `copied` stays `true` after a successful copy.                                                                                     |
| `onCopy`   | `(text: string) => void`                                                         | none     | Called with the copied text after a successful copy. This is a copy-state callback, not the native clipboard DOM event.                         |
| `onError`  | `(error: Error) => void`                                                         | none     | Called with the failure reason when a copy attempt fails. This is a copy-state callback, not the native error DOM event.                        |
| `children` | `ReactNode \| ((state: { copied: boolean; error: Error \| null }) => ReactNode)` | `"Copy"` | Button content, or a render function that receives `{ copied, error }`. When omitted, the label becomes `Copied` or `Try again` based on state. |
| `...props` | remaining `ButtonHTMLAttributes<HTMLButtonElement>`                              | none     | Forwarded to the button, including `className`, `style`, `disabled`, `aria-*`, and `onClick`.                                                   |
| `ref`      | `Ref<HTMLButtonElement>`                                                         | none     | Forwarded to the rendered button element.                                                                                                       |

`onClick` is called before the copy starts. Calling `event.preventDefault()` in
`onClick` skips the copy. A disabled button also does not start a copy.

The component also sets `data-copied="true"` or `data-copied="false"` on the
button. The only inline style in the package is on the visually hidden live
region; the button has no built-in visual styling.

### `copyToClipboard(text)`

```ts
const ok = await copyToClipboard("hello");
```

| Name      | Type               | Description                                                                                |
| --------- | ------------------ | ------------------------------------------------------------------------------------------ |
| `text`    | `string`           | The text to place on the clipboard.                                                        |
| `returns` | `Promise<boolean>` | Resolves to `true` if either clipboard path succeeds, otherwise `false`. It never rejects. |

The helper uses `navigator.clipboard.writeText(text)` when that API is available.
It falls back to a temporary, visually hidden textarea and
`document.execCommand("copy")` when the API is missing or the write rejects. The
textarea is removed and focus is restored in a `finally` block.

`copyToClipboard` is intended to be called in a browser in response to a user
action. It does not expose the underlying error; use `useCopy` when you need the
error object.

## Recipes

All recipes are complete client components. The Tailwind classes are examples
you can replace with your own styling approach.

### Icon swap after copy

```tsx
// CopyIconButton.tsx
"use client";

import { CopyButton } from "react-copy-clip";

function CopyIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <rect height="11" rx="2" width="11" x="9" y="9" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      className="size-5"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      viewBox="0 0 24 24"
    >
      <path d="m5 12 4 4L19 6" />
    </svg>
  );
}

export function CopyIconButton({ text }: { text: string }) {
  return (
    <CopyButton
      aria-label="Copy install command"
      className="inline-flex size-10 items-center justify-center rounded-lg border border-slate-300 text-slate-700 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 data-[copied=true]:border-emerald-600 data-[copied=true]:text-emerald-700"
      text={text}
    >
      {({ copied }) => (copied ? <CheckIcon /> : <CopyIcon />)}
    </CopyButton>
  );
}
```

The button keeps its accessible name when the icon changes. The built-in live
region announces `Copied` for screen-reader users.

### Copy from an input

```tsx
// CopyFromInput.tsx
"use client";

import { useState } from "react";
import { useCopy } from "react-copy-clip";

export function CopyFromInput() {
  const [value, setValue] = useState("https://example.com/invite/8f3c2a");
  const { copy, copied, error, reset } = useCopy({ timeout: 1800 });

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium" htmlFor="invite-url">
        Invite URL
      </label>
      <div className="flex gap-2">
        <input
          className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2"
          id="invite-url"
          onChange={(event) => {
            setValue(event.target.value);
            reset();
          }}
          value={value}
        />
        <button
          className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
          onClick={() => void copy(value)}
          type="button"
        >
          {copied ? "Copied!" : "Copy"}
        </button>
      </div>
      {error ? (
        <p className="text-sm text-red-600" role="alert">
          Could not copy: {error.message}
        </p>
      ) : null}
    </div>
  );
}
```

Editing the input calls `reset()` so a stale success state does not describe
new text.

### Code block with copy button

```tsx
// CodeBlock.tsx
"use client";

import { CopyButton } from "react-copy-clip";

interface CodeBlockProps {
  code: string;
  language?: string;
}

export function CodeBlock({ code, language = "bash" }: CodeBlockProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
      <div className="flex items-center justify-between border-b border-slate-800 px-4 py-2">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
          {language}
        </span>
        <CopyButton
          className="rounded-md px-2 py-1 text-xs font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          text={code}
        >
          {({ copied }) => (copied ? "Copied!" : "Copy")}
        </CopyButton>
      </div>
      <pre className="overflow-x-auto p-4 text-sm leading-6 text-slate-100">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function InstallSnippet() {
  return <CodeBlock code="npm install react-copy-clip" />;
}
```

Pass the exact string you want on the clipboard as `text`; the button does not
inspect or transform rendered code.

### Toast via `onCopy`

```tsx
// CopyWithToast.tsx
"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "react-copy-clip";

interface Toast {
  id: number;
  message: string;
}

export function CopyWithToast({ text }: { text: string }) {
  const [toast, setToast] = useState<Toast | null>(null);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2500);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message: string) {
    setToast({ id: Date.now(), message });
  }

  return (
    <div className="relative inline-flex">
      <CopyButton
        className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium hover:bg-slate-50"
        onCopy={() => notify("Copied to clipboard")}
        onError={() => notify("Could not copy. Check browser permissions.")}
        text={text}
      >
        Copy link
      </CopyButton>
      {toast ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-3 py-1.5 text-xs text-white shadow-lg"
          key={toast.id}
        >
          {toast.message}
        </div>
      ) : null}
    </div>
  );
}
```

The toast is marked `aria-hidden` because `CopyButton` already provides the
polite live announcement. Remove `aria-hidden` if you use the hook directly and
want the toast itself to be the live region.

### Tailwind CSS with `data-copied`

```tsx
// TailwindCopyButton.tsx
"use client";

import { CopyButton } from "react-copy-clip";

export function TailwindCopyButton({ text }: { text: string }) {
  return (
    <CopyButton
      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 shadow-sm transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 disabled:cursor-not-allowed disabled:opacity-50 data-[copied=true]:border-emerald-500 data-[copied=true]:bg-emerald-50 data-[copied=true]:text-emerald-800"
      text={text}
    >
      {({ copied }) => (
        <>
          <span aria-hidden="true">{copied ? "✓" : "⧉"}</span>
          <span>{copied ? "Copied!" : "Copy"}</span>
        </>
      )}
    </CopyButton>
  );
}
```

The arbitrary `data-[copied=true]:` variant requires Tailwind CSS 3.2 or later.
Keep the static class names intact so Tailwind can find them during its scan.

### Error handling UI

```tsx
// ErrorAwareCopy.tsx
"use client";

import { useCopy } from "react-copy-clip";

export function ErrorAwareCopy({ text }: { text: string }) {
  const { copy, copied, error, reset } = useCopy({ timeout: 2000 });

  return (
    <div className="space-y-2">
      <button
        className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
        onClick={() => void copy(text)}
        type="button"
      >
        {copied ? "Copied!" : error ? "Try again" : "Copy"}
      </button>
      {error ? (
        <div
          className="flex items-start gap-3 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
          role="alert"
        >
          <p className="flex-1">Copy failed: {error.message}</p>
          <button
            className="font-medium underline underline-offset-2"
            onClick={reset}
            type="button"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </div>
  );
}
```

`error.message` can come from the browser, so treat it as diagnostic text. For a
more controlled message, check `error.name` and display your own copy.

## Next.js App Router and SSR

The published JavaScript starts with `"use client"` in both ESM and CommonJS.
`useCopy` and `CopyButton` also carry the directive in source. This makes the
client boundary explicit for the Next.js App Router.

### Rendering the button from a Server Component

You can render `CopyButton` directly from a Server Component when its content is
plain React content:

```tsx
// app/page.tsx
import { CopyButton } from "react-copy-clip";

export default function Page() {
  return (
    <main className="mx-auto max-w-xl space-y-4 p-8">
      <h1 className="text-2xl font-semibold">Install react-copy-clip</h1>
      <CopyButton
        className="rounded-md bg-slate-900 px-3 py-2 text-sm font-medium text-white"
        text="npm install react-copy-clip"
      >
        Copy install command
      </CopyButton>
    </main>
  );
}
```

A render-function child is a JavaScript function, so it cannot be passed from a
Server Component to a Client Component. Put that pattern in a file marked
`"use client"`:

```tsx
// app/CopyWithFeedback.tsx
"use client";

import { CopyButton } from "react-copy-clip";

export function CopyWithFeedback() {
  return (
    <CopyButton text="npm install react-copy-clip">
      {({ copied }) => (copied ? "Copied!" : "Copy")}
    </CopyButton>
  );
}
```

### SSR behavior

- No module reads `window`, `navigator`, or `document` while it is being
  imported or rendered. Browser APIs are touched only when a copy runs.
- The server and the first client render both start with `copied === false` and
  `error === null`, so initial markup is deterministic.
- The timer and all cleanup run inside `useEffect`, which does not execute on
  the server.
- `copyToClipboard` is still a browser-side action. Call it from an event handler
  or after the component has mounted, not during server rendering.
- There is no CSS file to import and no provider to install.

## Accessibility

`CopyButton` renders a sibling `<span role="status" aria-live="polite"
aria-atomic="true">` immediately after the button. The span is visually hidden
with inline positioning and clipping rules, remains in the accessibility tree,
and initially has no content. It announces `Copied` after a successful copy,
`Copy failed` after a failure, and clears when the state resets.

The live region is a sibling rather than a child so its text does not become part
of the button's accessible name. If you provide an icon-only button, give it an
`aria-label` or `aria-labelledby`; the icon swap recipe does this with
`aria-label="Copy install command"`.

Additional guidance:

- Use `data-copied` for enhancement, not as the only way to communicate state.
  Keep the visible label, an icon change, or the live announcement meaningful.
- Style `:focus-visible` clearly; the package intentionally ships no focus styles.
- Do not rely on color alone to distinguish copied, failed, and idle states.
- In custom error UIs, use `role="alert"` for an error message that appears after
  an attempt, as the error-handling recipe does.
- Avoid duplicate announcements. If you display a separate toast alongside
  `CopyButton`, mark it `aria-hidden` or build the toast on the hook directly.
- The component respects `disabled`; it does not start a copy while disabled.
- Calling `event.preventDefault()` from your `onClick` cancels the copy.

## Browser support and clipboard fallback

| Environment                   | Clipboard path                                                                                                   |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| Current Chrome, Edge, Firefox | `navigator.clipboard.writeText` in a secure context, with the textarea fallback if it is unavailable or rejects. |
| Safari and iOS Safari         | `navigator.clipboard.writeText` in a secure context when called from a user gesture, with the fallback.          |
| Older browsers                | The temporary-textarea plus `document.execCommand("copy")` path when the browser supports it.                    |
| Server rendering              | No browser API is accessed. A copy attempt without DOM or navigator APIs resolves to `false`.                    |

### HTTPS requirement

The async Clipboard API is available only in secure contexts. Use HTTPS in
production. `http://localhost`, `http://127.0.0.1`, and similar loopback
addresses are treated as secure by modern browsers. A plain
`http://192.168.x.x` development URL usually is not.

The legacy `execCommand("copy")` fallback has its own restrictions and may still
be blocked in an insecure context or by browser policy. Treat a `false` result
as a real failure and show a helpful message or a manual-copy alternative.

### User activation

Browsers generally require a user gesture for clipboard writes. Start the copy
directly from a click or key handler. Calling `copy()` after a long async
operation, a timer, or on initial mount is likely to be rejected. `CopyButton`
starts the copy synchronously from its click handler, then awaits the clipboard
promise.

### iOS Safari notes

- Keep the copy call inside the tap handler. Avoid awaiting unrelated work first.
- The fallback focuses a readonly textarea, selects its contents, calls
  `setSelectionRange(0, text.length)`, and removes the textarea afterward. This
  covers Safari versions that need the selection range before `execCommand`.
- A sandboxed web view, an embedded browser, or a page without a secure context
  may reject both paths. Check `error` and offer a manual selection fallback.
- The clipboard UI may appear briefly on some iOS versions. This is controlled by
  the browser, not the package.

### Iframes and permissions policy

A cross-origin iframe can use the Clipboard API only when its embedding page
allows it. Add the `clipboard-write` permission to the iframe:

```html
<iframe
  src="https://example.com/widget"
  allow="clipboard-write"
  title="Copy widget"
></iframe>
```

If the embedding page cannot be changed, the iframe may not be allowed to write
to the clipboard. The fallback runs after a rejection, but a restrictive
sandbox or permissions policy can block that too. Test the copy action in the
real embedding context.

## TypeScript usage

The package is authored in strict TypeScript and publishes declarations next to
both builds: `dist/index.d.ts` for `import` and `dist/index.d.cts` for
`require`. The following public types are exported from the package root:

| Type              | Shape                                                                                                             |
| ----------------- | ----------------------------------------------------------------------------------------------------------------- |
| `UseCopyOptions`  | `{ timeout?: number; onCopy?: (text: string) => void; onError?: (error: Error) => void }`                         |
| `UseCopyResult`   | `{ copy: (text: string) => Promise<boolean>; copied: boolean; error: Error \| null; reset: () => void }`          |
| `CopyButtonProps` | Native button props (except `children`, `type`, `onCopy`, and `onError`) plus the props above and `text: string`. |
| `CopyButtonState` | `{ copied: boolean; error: Error \| null }`, the argument passed to a render-function child.                      |

```tsx
import { CopyButton, copyToClipboard, useCopy } from "react-copy-clip";
import type {
  CopyButtonProps,
  CopyButtonState,
  UseCopyOptions,
  UseCopyResult,
} from "react-copy-clip";

const options: UseCopyOptions = {
  timeout: 1500,
  onCopy: (text) => console.log("Copied:", text),
  onError: (error) => console.warn("Copy failed:", error.message),
};

const renderLabel = ({ copied, error }: CopyButtonState) =>
  error ? "Try again" : copied ? "Copied!" : "Copy";

export function TypedExample() {
  const state: UseCopyResult = useCopy(options);
  const buttonProps: CopyButtonProps = {
    text: "typed text",
    timeout: 1500,
    onCopy: options.onCopy,
  };

  async function copyDirectly(text: string): Promise<boolean> {
    return copyToClipboard(text);
  }

  return (
    <>
      <CopyButton {...buttonProps}>{renderLabel}</CopyButton>
      <button onClick={() => void state.copy("typed text")} type="button">
        {renderLabel(state)}
      </button>
      <button onClick={() => void copyDirectly("typed text")} type="button">
        Copy without state
      </button>
    </>
  );
}
```

The package works with the standard `Bundler`, `NodeNext`, and `Node16` module
resolution modes through its `exports` map.

## FAQ and troubleshooting

### Why does copying not work on plain HTTP?

The async Clipboard API requires a secure context. Use HTTPS, or use
`http://localhost` / `http://127.0.0.1` during development. A LAN address such as
`http://192.168.1.20:3000` is not a secure context in most browsers. You can check
the browser's decision with `window.isSecureContext`.

### It fails inside an iframe

Check the iframe's `allow` attribute and the embedding page's
`Permissions-Policy` header. Third-party iframes usually need
`allow="clipboard-write"`. If you do not control the parent page, the clipboard
may be blocked by design. Inspect `error.name` and `error.message`, and provide a
manual fallback such as a readonly input containing the text.

### It fails in a modal or dialog

Make sure the copy starts in a real click or key event inside the open dialog.
Do not wait for an animation, a network request, or a state transition before
calling `copy()`. If your dialog library restores focus or closes during the
click handler, the browser may no longer consider the document focused when the
clipboard request runs. Call `copy(text)` before starting async close logic, and
surface `error` if the browser still refuses. The element being inside a portal
or an `aria-modal` dialog does not otherwise change how clipboard permissions
work.

### Why can't I pass a render function from a Next.js Server Component?

Functions cannot cross the Server Component to Client Component boundary. Put
the render function in a module marked `"use client"`, or pass a plain string or
other serializable React node as children from the Server Component.

### Does `CopyButton` work inside a form?

Yes. It always renders `type="button"`, so clicking it does not submit the form.
The `type` prop is intentionally omitted from `CopyButtonProps`.

### How do I test a component that uses the package?

In jsdom, define a clipboard mock before each test. For example:

```ts
import { vi } from "vitest";

Object.defineProperty(navigator, "clipboard", {
  configurable: true,
  value: { writeText: vi.fn().mockResolvedValue(undefined) },
});
```

For fallback tests, remove the clipboard mock and stub
`document.execCommand = vi.fn(() => true)`. With Vitest fake timers, wrap
`vi.advanceTimersByTime(...)` in `act(...)` when testing a rendered component.

### Does `copied` reset if I copy again before the timeout?

Yes. Starting another copy clears the existing timer and state. The new
successful copy gets a fresh timeout.

## Contributing

Issues and pull requests are welcome at
[anikdocs99-tech/REACT-COPY-CLIP](https://github.com/anikdocs99-tech/REACT-COPY-CLIP).
Please include a failing test for bug fixes and a short rationale for API
changes.

```bash
git clone https://github.com/anikdocs99-tech/REACT-COPY-CLIP.git
cd REACT-COPY-CLIP
npm install
npm run dev
```

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

Development uses Node 18.18 or newer. CI runs lint, type checking, tests, and the
build on Node 18, 20, and 22, plus a React 18 compatibility job. Source files
should stay small and readable; `src` contains only the public implementation,
and tests live alongside the code.

## License

[MIT](./LICENSE) © anikdocs99-tech
