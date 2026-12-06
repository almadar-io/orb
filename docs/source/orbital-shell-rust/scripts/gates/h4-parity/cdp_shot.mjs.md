## What the script is for
Lines: 1-31
This is a Node ES module in the h4 parity gate of the Rust shell. The header comment says its job: capture a URL at 1280 by 900 once the page has rendered app content, no network request is in flight, and the document has not changed for a second and a half, with a twenty five second cap. It writes a png and an html file and prints a status word, WEB_OK or WEB_TIMEOUT. The gate compares these web captures with desktop captures of the same behavior.

The imports are spawn from node:child_process and writeFileSync from node:fs. Command line values are pulled with a destructuring assignment from process.argv.slice(2): url, out, profile and port. The reuse flag comes from the CDP_REUSE environment variable. When it is set, the script opens a new tab in a Chrome that is already listening on the debug port; otherwise it spawns its own headless Chrome with spawn and a list of flags such as a remote debugging port, a user data directory and a window size. The chrome path defaults to the macOS app and can be overridden with the CHROME variable, using the nullish coalescing operator.

devtools is an async helper that polls the DevTools HTTP endpoint up to a hundred times with fetch and a hundred millisecond sleep, returning the parsed JSON, and throwing when Chrome never answers. A try and catch with an empty catch handles the starting period. sleep is a promise wrapped around setTimeout, which is how Node code waits without blocking.

exitCode and targetId are declared outside a try block so that the finally block can use them.

```mermaid
flowchart LR
A[Args and env] --> B[Chrome]
B --> C[DevTools HTTP]
C --> D[WebSocket target]
```

## Talking to Chrome over the DevTools protocol
Lines: 32-75
Inside the try block the script finds the page target. With reuse, it asks the devtools endpoint to create a new tab with a PUT and keeps its id and websocket URL. Without reuse it loops, listing targets until it finds one of type page. The optional chaining operator reads the URL without failing on an empty result.

It opens a WebSocket, which Node provides as a global, and waits for the open event with a promise that resolves once. A pending Map holds the resolver of each request by numeric id, an inFlight Map holds the network requests not yet finished, and an errors list collects page exceptions. The message handler parses each frame as JSON. If it carries an id that is pending, the stored resolver is called. Network.requestWillBeSent adds to inFlight unless the request is an EventSource, which stays open forever, or a blob or data URL, and records the time of the change. loadingFinished and loadingFailed remove the entry. Runtime.exceptionThrown and console errors are added to the errors list.

send wraps the protocol in a promise: it increments the id, stores the resolver and sends a JSON message. The script then enables the Runtime, Page and Network domains and overrides the device metrics to 1280 by 900 with a scale factor of one and no mobile emulation. It navigates to the URL.

probe is a string of JavaScript evaluated inside the page. It reads the root element or the body and returns JSON with the length of the inner HTML, the length of the visible text and the theme attribute. The script treats these numbers as a fingerprint of the page.

```mermaid
sequenceDiagram
participant S as Script
participant C as Chrome
S->>C: Network and Page enable
S->>C: Page navigate
C-->>S: request events
S->>C: Runtime evaluate probe
C-->>S: fingerprint
```

## Waiting for a settled page and cleaning up
Lines: 76-91
The settle loop polls every two hundred and fifty milliseconds for up to twenty five seconds. Each round evaluates the probe with returnByValue and reads the result through optional chaining. If the fingerprint changed since the last round, the stable timer restarts. Otherwise the script parses it and declares success only when the page has content, nothing is in flight, and a second and a half has passed since the later of the last DOM change and the last network change. The status starts as WEB_TIMEOUT and becomes WEB_OK on success, so a page that never settles still produces a capture.

After the loop it takes a png screenshot, decodes the base64 data with Buffer.from and writes it to the output path. It then evaluates the document outer HTML and writes it next to the png, replacing the extension with a regular expression. It prints the status and the last fingerprint, then a line for each request still in flight and each console error, which the compare and summary scripts of the gate read from the log.

The catch block prints WEB_FAIL with the error message and sets the exit code to one. The finally block always runs: in reuse mode it closes the tab it opened, and otherwise it kills the Chrome child with SIGKILL, so no browser is left running. The script ends with process.exit and the exit code, which is needed because open sockets would otherwise keep Node alive.

In the gate, the shell script that drives the h4 run calls this file once per behavior and theme, and the compare.py, summary.py and composite.py files in this folder read the images and log lines it produces.

```mermaid
stateDiagram-v2
[*] --> Polling
Polling --> Polling : page changed
Polling --> WEBOK : settled
Polling --> WEBTIMEOUT : 25 seconds
WEBOK --> Captured
WEBTIMEOUT --> Captured
Captured --> [*]
```
