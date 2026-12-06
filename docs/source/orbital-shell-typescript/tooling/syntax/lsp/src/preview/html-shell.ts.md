## What this file is for
Lines: 1-37
This module generates the complete HTML page that the RTL preview serves. The header lists what the page does: right-to-left layout with the Noto Naskh Arabic font, a palette taken from Al-Jazari, a WebSocket that reconnects with a status badge, scroll position kept across updates, and a follow mode that tracks the active editor file. All styling is inline, so the only outside request is the optional font.

The function htmlShell takes a port that is unused, a document URI or null, and the initial HTML content, and returns one big template literal. The first step builds wsUrlExpr, a string holding a JavaScript expression. For a pinned document it adds a doc query parameter, with the URI put in through JSON.stringify so quotes are escaped safely, and encoded in the browser by encodeURIComponent. In follow mode it connects with no parameter. A template literal in backticks allows embedded expressions and spans many lines.

## Page head and styles
Lines: 38-386
The document starts with the html element set to Arabic and right-to-left, a charset, a viewport and the font links. The style block defines CSS variables for the colors named brass, crimson, lapis, sky, gold and ivory, plus background and text colors. Then come rules for the status badge, schema name and description, orbital sections, entity blocks, the fields table, trait blocks, state pills with initial and terminal looks, event tags, transitions, guards and effects, the s-expression code view with colors per token type, the pages list, the error block, the diagram container, and ordinary Markdown elements such as headings, quotes, lists, code and tables.

These class names are the contract with the renderers, defined elsewhere: they emit HTML using these classes and this page styles them. Borders use the right side because the layout is mirrored. Code and s-expression blocks are forced left-to-right.

## Body and script
Lines: 387-455
The body has a status element showing the disconnected label from AR_LABELS, and a content element holding the initial HTML. Then an inline script runs in a closure. It reads the WebSocket URL, sets whether follow mode is on, and defines connect.

connect closes any old socket inside a try block and opens a new one. On open it shows the connected label and cancels a pending reconnect timer. On message it parses the JSON. For update or switch it records the URI, keeps the scroll position for an update and resets to the top for a switch, and replaces the content HTML. A closed message shows the document closed label. On close it shows the disconnected label and schedules another connect after two seconds. The labels are put in the script with JSON.stringify for safe quoting.

In follow mode the script also polls the active endpoint every two seconds with fetch and promise chaining, and swaps in the content when the URI changes.

```mermaid
stateDiagram-v2
[*] --> Disconnected
Disconnected --> Connected : socket open
Connected --> Disconnected : socket close
Disconnected --> Disconnected : retry after 2s
```

The preview server, defined elsewhere in this folder, calls htmlShell when a browser requests the page, then pushes updates through the WebSocket.
