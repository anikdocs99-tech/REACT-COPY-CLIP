# Local demo

This folder contains a small, styled playground for the local package build. It is
not included in the published npm tarball.

```bash
# Build the library first, then bundle and serve the demo
npm run build
npm run demo:build
npm run demo
```

Open <http://127.0.0.1:4173> and try:

1. **Copy install command**, then paste into **Verify the clipboard**.
2. **Simulate failure** to exercise the hook's error state and `onError` callback.
3. Edit the text, call `copyToClipboard()` directly, or copy the code snippet.

The demo imports the built package from `../dist/index.js`, so run
`npm run build` after changing library source. Set `PORT` to use a different
port.
