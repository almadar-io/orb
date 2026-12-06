## What this file is for
Lines: 1-29
This file defines useImageCache, a React hook that preloads images by URL so a canvas renderer can draw them later without waiting. It lives in the web renderer's hooks folder. It takes a list of URL strings and returns a getter, a loaded flag and a pending count.

The ImageCacheResult interface names those three return fields. It imports updateAssetStatus from the lib folder's verificationRegistry, where the meaning of the status values is defined elsewhere; here the hook only reports pending, loaded and failed per URL.

## Refs and state
Lines: 30-33
The hook keeps its cache in useRef holders: a Map from URL to HTMLImageElement and a Set of URLs still loading. A ref is a mutable box that survives renders and does not trigger a re-render when changed, which suits a cache that should persist but not repaint on every write. Only the pending count is real state, so changes to it update the component.

## Loading new URLs
Lines: 35-67
An effect runs when the joined URL list changes. The dependency is urls.join with a comma, a string, so a new array with the same URLs does not re-run the effect. The effect filters for URLs that are non-empty and neither cached nor loading. With none it returns early.

Otherwise it adds the count to pendingCount through a functional update, then for each URL adds it to the loading set and creates an Image with crossOrigin set to anonymous so the canvas is not tainted by cross-origin pixels. The onload handler stores the image, removes the URL from the loading set, decreases the count with Math.max to never go below zero, and reports loaded. The onerror handler does the same but reports failed and caches nothing. Each closure captures url and img from its loop iteration, since const in a for of loop gives each pass its own binding. Setting src starts the request, after the pending status is reported.

```mermaid
stateDiagram-v2
[*] --> pending : src set
pending --> loaded : onload
pending --> failed : onerror
```

## The getter and the result
Lines: 69-78
getImage is a useCallback with no dependencies that reads the cache ref, returning undefined until the image has loaded. The hook returns the getter, isLoaded as pendingCount equal to zero, and pendingCount.

Because the cache lives in a ref, getImage returns a new answer without any state change, so callers must repaint when isLoaded changes. Which canvas components call it is defined elsewhere.
