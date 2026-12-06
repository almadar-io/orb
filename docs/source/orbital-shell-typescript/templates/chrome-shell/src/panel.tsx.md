## What this file is for
Lines: 1-18

This is the side panel of the extension, a React page that shows the running program. The worker runs the whole program; the panel only shows it, over a port. The imports bring React hooks, createRoot, parseOrbitalSchema from the core package, createChannelTransport from shell-web, chromeConsent from shell-chrome, the OrbPreview renderer, the program text, the channel helpers and the stylesheet.

The suffix question-mark-raw on the program import tells Vite to import the file as a string. consentAsk is built from chromeConsent with a function that returns chrome.identity, so the OAuth consent step runs through Chrome's identity API.

loadPanelKernel uses a dynamic import of the generated kernel module and awaits its kernelReady promise, so the panel's own kernel loads on first use and not with the page. makeCanvas3D and makeSceneCanvas chain from it to create canvases. schema is the parsed program, with parseOrbitalSchema validating the JSON.

## The Panel component
Lines: 20-50

The comment says that if the port closes because the worker stopped or updated, the panel connects again and shows the program afresh. Panel holds a counter state named connection. useMemo creates the port with chrome.runtime.connect whenever the counter changes. A second useMemo builds the transport from the port channel with hostsBrowserStore true, which tells the runtime the other end owns browser-stored data.

A useEffect with the port as a dependency sets an interval that posts the keep-alive message and registers a reconnect function on disconnect that increments the counter. Its cleanup clears the timer, removes the listener and disconnects the port. The function component returns OrbPreview with the schema, transport, kernel loaders, start page path, consent handler and full height, with the counter as its key so a reconnect remounts it.

```mermaid
stateDiagram-v2
[*] --> Connected
Connected --> Disconnected : worker stops
Disconnected --> Connected : reconnect
```

## Mounting
Lines: 52-53

The last lines find the element with id root and, if present, render the Panel into it.

```mermaid
sequenceDiagram
participant P as Panel
participant W as Worker
P->>W: connect almadar-view
P->>W: keep alive every 20 s
W-->>P: program events
```

## How the template uses it
Lines: 53-53

panel.html, defined elsewhere in the template, loads this module. The worker serves the other end of the port.
