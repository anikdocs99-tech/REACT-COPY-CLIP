// @vitest-environment node

import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CopyButton } from "./CopyButton";
import { useCopy } from "./useCopy";

function HookProbe() {
  const { copied, error } = useCopy();
  return <span>{copied ? "copied" : error ? "error" : "idle"}</span>;
}

describe("server-side rendering", () => {
  it("renders CopyButton without browser globals", () => {
    expect(typeof window).toBe("undefined");

    const html = renderToString(
      <CopyButton text="npm i react-copy-clip">
        {({ copied }) => (copied ? "Copied!" : "Copy")}
      </CopyButton>,
    );

    expect(html).toContain('<button type="button"');
    expect(html).toContain('data-copied="false"');
    expect(html).toContain("Copy");
    expect(html).not.toContain("Copied!");
    expect(html).toContain('aria-live="polite"');
  });

  it("renders the hook's initial state on the server", () => {
    expect(renderToString(<HookProbe />)).toContain("idle");
  });
});
