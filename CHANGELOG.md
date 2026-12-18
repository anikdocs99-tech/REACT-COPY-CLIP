# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.0.1] - 2026-12-18

### Added

- Local demo playground with `npm run demo` and `npm run demo:build`. The demo
  files are for development and are not included in the published npm tarball.

### Fixed

- Repository, homepage, issue tracker, author profile, copyright holder, README
  clone and contributing links, CI badge, and changelog release link now
  consistently use
  [anikdocs99-tech/REACT-COPY-CLIP](https://github.com/anikdocs99-tech/REACT-COPY-CLIP).

## [1.0.0] - 2026-12-18

### Added

- `useCopy` hook with `copy`, `copied`, `error`, and `reset`, plus optional
  `timeout`, `onCopy`, and `onError` options.
- `CopyButton` component with render-function children, native button prop and
  ref forwarding, `data-copied`, and a visually hidden live announcement.
- `copyToClipboard` helper using the async Clipboard API with a temporary
  textarea and `document.execCommand("copy")` fallback.
- ESM and CommonJS builds with bundled TypeScript declarations and a
  `"use client"` banner.
- Vitest and Testing Library coverage for success, failure, timers, cleanup,
  repeated copies, fallback behavior, announcements, and server rendering.
- ESLint, Prettier, strict TypeScript, GitHub Actions CI, and package metadata.

[1.0.1]: https://github.com/anikdocs99-tech/REACT-COPY-CLIP/releases/tag/v1.0.1
[1.0.0]: https://github.com/anikdocs99-tech/REACT-COPY-CLIP/releases/tag/v1.0.0
