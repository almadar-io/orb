## What this file is for
Lines: 1-16

This is a service worker, a script the browser runs in the background, that receives web push messages and shows them as system notifications. It is part of the client package of the almadar-shell template.

The first line is a triple-slash reference to the webworker library, which gives the compiler the worker types. The declare const line tells TypeScript that self is a ServiceWorkerGlobalScope; declare adds a type with no emitted code. The PushMessage interface has a required title and body and optional url and icon.

readMessage takes a PushEvent and returns a PushMessage or undefined. It returns undefined when the event has no data. Otherwise it parses the JSON into a Partial of PushMessage, where every field is optional, so the code must check each one with typeof. Only strings are accepted. The return builds an object with spread syntax: the optional url and icon are added only when they are strings, using a conditional that spreads an empty object otherwise. This keeps absent fields absent, which matters under strict optional property settings.

```mermaid
flowchart LR
A[PushEvent] --> B[readMessage]
B --> C[PushMessage]
B --> D[undefined]
```

## Push and click handlers
Lines: 18-34

The push listener calls readMessage and returns early when the message is malformed. Otherwise it shows a notification with event.waitUntil, which tells the browser to keep the worker alive until the promise settles. The notification data carries a url, defaulting to the root with the nullish operator, and an icon only if given.

The notificationclick listener closes the notification and reads the stored url. It builds an absolute URL with new URL against the worker's origin, then asks clients.matchAll for open windows, including those the worker does not control yet. If a window already has the target address it is focused; otherwise openWindow opens a new one. Both branches return a promise, and the whole chain is passed to waitUntil.

```mermaid
sequenceDiagram
participant S as Server
participant W as Worker
participant U as User
S->>W: push event
W->>U: showNotification
U->>W: notificationclick
W->>U: focus or open window
```

## How the template uses it
Lines: 36-36

The closing export of an empty object marks the file as a module so top-level declarations stay local. Which other file registers this worker is not shown here; it is defined elsewhere in the client package.
