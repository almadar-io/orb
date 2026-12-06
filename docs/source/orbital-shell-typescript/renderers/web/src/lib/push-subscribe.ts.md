## What this file is for
Lines: 1-5
This file answers the browser push-subscribe host ask on the web. It imports isJsonObject and the JsonValue type from core, and HostAskError and the HostPushSubscription type from shell-runtime's host module. PUSH_WORKER_URL is the path of the push service worker, which the client build ships at its root so it can take the whole site as scope.

## Base64url helpers
Lines: 7-19
base64UrlToBytes turns a base64url string into bytes. It swaps the url-safe characters for the standard ones, pads with equals signs up to a multiple of four using padEnd, decodes with atob and fills a Uint8Array one char code at a time. Its return type names the ArrayBuffer parameter, which keeps the buffer type exact. bytesToBase64Url goes the other way: it builds a binary string from the bytes, encodes with btoa and rewrites the characters back, trimming the padding with a regular expression.

## Fetching the server key
Lines: 21-30
vapidPublicKey is an async function, so it returns a promise. It computes the origin: the page origin when apiBase is empty, otherwise the origin of the base resolved against the page. The comment explains that the host serves the key at its origin's root even when the app's API sits under a path. It fetches the key, throws a HostAskError with the code unavailable when the status is not ok or the body has no non-empty publicKey string, and otherwise returns it. The body is typed JsonValue and narrowed with isJsonObject, so there is no cast.

```mermaid
sequenceDiagram
participant Web as webPushSubscribe
participant Server
Web->>Server: GET vapid public key
Server-->>Web: publicKey
Web->>Web: subscribe with key
```

## webPushSubscribe
Lines: 32-49
webPushSubscribe takes an apiBase and returns an async function that yields a HostPushSubscription. The returned function checks that the browser has service workers, PushManager and Notification, and throws unavailable otherwise. It asks for notification permission and throws a denied error unless granted. It registers the worker with scope root, awaits the ready registration, and reuses an existing subscription or subscribes with userVisibleOnly and the decoded server key. It reads the p256dh and auth keys and throws if either is null, then returns an object of kind webpush with the endpoint and the two keys encoded. The function-returning-function shape lets the host install a ready ask handler.

```mermaid
stateDiagram-v2
[*] --> Checked
Checked --> Permitted : permission granted
Permitted --> Registered : worker registered
Registered --> Subscribed : subscription made or reused
Subscribed --> [*]
```

## How the crate uses it
Lines: 49-49
The web host registers the function returned here as its answer to the browser push-subscribe ask, and the kernel's caller receives the subscription. That registration is defined elsewhere.
