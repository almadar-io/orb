## What this file is for
Lines: 1-29
This module is a lazy, on-demand image cache for canvas painting. The header explains why it differs from the eager preload hook: the descriptor-driven draw host discovers texture URLs while walking the scene each frame, so it needs a cache keyed by any URL that loads on the first miss and returns the decoded image once ready. It keeps the updateAssetStatus hook so verification tools can still observe asset loads. The use client directive marks it as browser code.

It imports the AssetLoadStatus type from core and updateAssetStatus from the verification registry. Entry is a private interface with the image element, a status, an optional onReady callback, fired once when a pending load resolves so a draw host can redraw, and an optional failedAt time that also throttles retries. RETRY_AFTER_MS is five seconds; the comment says a transient 404, such as an asset deploy landing after the code, must self-heal. The cache is a module-level Map from URL to Entry.

## Starting a load
Lines: 30-52
startLoad creates an Image, sets crossOrigin to anonymous so the canvas is not tainted by cross-origin art, which the comment says would make capture calls throw, and reuses an existing entry or creates a pending one. It assigns event handlers. onload sets the status to loaded, reports to the verification registry and fires onReady. onerror sets failed, records the time, reports, and also fires onReady, because a failure is a state worth repainting with fallback art. Setting src starts the fetch. The handlers close over the entry, so they update the same object that the cache holds.

```mermaid
stateDiagram-v2
[*] --> pending
pending --> loaded : onload
pending --> failed : onerror
failed --> pending : retry after 5 s
```

## Reading the cache
Lines: 53-93
getOrLoadImage is safe to call every frame. It returns null for an empty URL or when there is no window, which is the server rendering case. For a known entry it returns the image when loaded. For a pending entry it updates the callback. For a failed entry whose last attempt is old enough, it stamps the time, so the next frame does not start a duplicate fetch, and starts a new load on the same entry. In all those cases not loaded yields null. For an unknown URL it starts a load, stores the entry and reports pending. clearImageCache empties the map for tests, and getImageStatus returns the status or undefined, so painters can tell pending from failed, both of which return null from getOrLoadImage.

Canvas painters in the drawable folder and the sprite code, defined elsewhere, call getOrLoadImage each frame.
