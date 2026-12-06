## What this file is for
Lines: 1-16
This module implements the web host's answer to the auth/consent ask: open the authorize URL in a popup and wait for the redirect back to this origin. It imports consentFromRedirect, HostAskError and two type-only names from the shell-runtime host module, where the ask contract lives.

ConsentPopup is a small interface describing just what the code needs from a browser window: a readonly closed flag, a readonly location with an href, and a close method. ConsentPopupEnv bundles the outside world: the page origin, an open function that may return null, and a wait function returning a Promise. Describing the environment as an interface lets tests supply a fake instead of a real window. POLL_MS is 250 milliseconds.

## The consent flow
Lines: 17-37
consentByPopup takes an env and returns an async function from a HostConsentRequest to a Promise of HostConsentAnswer. It opens the authorize URL; a null popup means the browser blocked it, and it throws a HostAskError with the code unavailable. Throwing a typed error with a code is how this host reports failure back to the kernel.

Inside an endless for loop it checks if the popup was closed, and throws HostAskError cancelled. It reads popup.location.href inside try and catch, because reading the location of a window on another origin throws, and the catch treats that as not yet known. When the href is defined, not about:blank, and its parsed URL has the same origin as the page, the redirect has come back: it closes the popup and returns consentFromRedirect of the href, which extracts the code and state. Otherwise it awaits env.wait for the poll interval.

```mermaid
stateDiagram-v2
[*] --> Opening
Opening --> Polling : popup opened
Opening --> Failed : blocked
Polling --> Failed : closed
Polling --> Answered : same origin redirect
```

## The browser environment
Lines: 38-45
browserConsentEnv builds a ConsentPopupEnv from a Window: the origin, an open that calls window.open with a fixed name and size features, and a wait that wraps setTimeout in a new Promise. A Promise constructor turns a callback API into something awaitable.

The web shell passes its window in and registers the resulting function as the host's consent handler; where that registration happens is defined elsewhere.
