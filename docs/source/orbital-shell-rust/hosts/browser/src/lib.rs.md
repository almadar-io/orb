## What this file is for
Lines: 1-30
This crate is a thin client for the Chrome DevTools Protocol. The doc comment says it launches Chrome with a debugging port, attaches to one page, sends commands and reads the answers, and that the browser driver of orb verify walks a web client through it. Nothing else is wrapped, so it is small on purpose.

It imports serde_json for JSON messages, tungstenite for the WebSocket, and standard library types for processes, networking and time. chrome_executable returns an Option of PathBuf. It checks the ORB_CHROME environment variable and keeps the path only if it exists, then tries a list of known install paths for Chrome and Chromium on macOS and Linux. An Option return is the honest answer when nothing is found. The code uses iterator methods map and find to search a const array of strings.

## The Chrome type and cleanup
Lines: 31-55
Chrome holds the child process, the WebSocket, a counter for message ids, an optional session id, a list of events read while waiting for an answer, and a TempProfile. TempProfile is a tuple struct wrapping a path, and it implements Drop, the trait that runs code when a value goes out of scope. Its drop removes the temporary profile folder. The field name starts with an underscore, which keeps the field alive for the whole life of Chrome without being read. Chrome also implements Drop: it kills the child and waits for it, so no browser is left running. The let underscore pattern ignores the Result from these calls, since there is nothing useful to do on failure.

```mermaid
classDiagram
Chrome --> TempProfile
Chrome --> WebSocket
Chrome --> Child
```

## Launching and attaching
Lines: 57-117
launch takes a borrowed Path and returns anyhow::Result<Self>, where anyhow is an error type that holds any error with context. A static AtomicU64 counts launches, and fetch_add gives each launch a unique number, so profile folders do not collide even in parallel tests. The program starts Chrome headless with remote debugging on port zero, which makes the operating system choose a port, and with its stdout dropped and stderr piped.

It reads stderr line by line until it finds the line that begins with DevTools listening on, using strip_prefix, and takes the URL. If Chrome exits first, an error is returned. The WebSocket config removes message and frame size limits, because screenshots outgrow the 16 MiB default. It then connects, builds Self, creates a target page, attaches to it with flatten set, saves the session id and enables the Page and Runtime domains.

## Sending commands and navigating
Lines: 119-162
send increments the id, builds a JSON message, adds the session id when attached, and sends it as text. It then loops reading messages. A message whose id equals the sent id is the answer: an error field becomes a bail, otherwise the result is returned. Messages with a method field are events and are pushed onto the events list for later. The let else pattern skips non text messages.

navigate clears any old load event, sends Page.navigate, and polls until a Page.loadEventFired event shows up or the deadline passes. Each loop sends a harmless evaluate call so that the socket is read and events are collected.

```mermaid
sequenceDiagram
participant C as Chrome
participant S as Socket
C->>S: send method with id
S-->>C: events
S-->>C: reply with id
```

## Evaluating, waiting and screenshots
Lines: 164-203
evaluate runs a script with awaitPromise and returnByValue set, so promises are awaited and results come back as JSON. A thrown error appears in exceptionDetails and becomes an error carrying the description. wait_for evaluates a predicate every 50 milliseconds until it is true or the timeout passes. screenshot asks for a PNG, takes the base64 data, and decodes it with orbital_core::codec::base64_decode, defined elsewhere.

## Tests and how the crate uses it
Lines: 205-262
The tests need a real Chrome, so a helper returns None when none is found and the test returns early with a note. The first test loads a data URL, reads a value, awaits a promise, reads the page text, waits on a predicate and checks that the screenshot starts with the PNG signature bytes. The second is a control: a thrown error and a predicate that stays false are both errors. The orb verify browser driver is the user of Chrome, and this file does not itself know about web clients.
