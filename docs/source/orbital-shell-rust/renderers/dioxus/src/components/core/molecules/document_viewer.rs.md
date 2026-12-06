## What this file is for
Lines: 1-72
This file renders the document-viewer pattern for the Dioxus renderer: a viewer for a PDF in an iframe, HTML content or plain text, with a toolbar for zoom, paging, download, print and extra actions, and tabs when several documents are given. DocumentViewerRenderer is a unit struct with an associated constant NAME.

Eight constants name private events, such as ZOOM_IN, PAGE_NEXT, DOWNLOAD and TAB, plus an ACTION_PREFIX for custom actions. ViewerProps derives Props, Clone and PartialEq, which Dioxus needs to compare props between renders. Helpers arr, text and icon_button build Value specs for a Vec wrapper, a typography span and a ghost icon button with an aria-label.

css_size matches on the height prop: a string is used as is, numbers get px, and anything else gives 600px. Matching on Option of Value variants handles each shape without casts.

## State and derived values
Lines: 74-115
Viewer is a function component. It keeps zoom, the active document index and the page number in signals made with use_signal, a hook for local state. It reads many props, using filter to treat empty strings as missing, and picks the active document from the documents array. The active source, content and type come from that document, falling back to the top-level props with or and unwrap_or.

Option chains such as and_then, filter and or read like a priority list: use the document's own value if non-empty, else the shared one.

## The adapter for toolbar events
Lines: 117-182
The adapter is an EventSink built with Callback::new and a move closure that matches the event name against the constants. Zoom in and out step by 25 and clamp between 50 and 200 with min and max. Page events clamp to the range and emit DOCUMENT_PAGE_CHANGE through the outer sink. Download and print emit their own events. The tab event reads a tab id, strips the doc- prefix and parses an index with parse and if let Ok.

The last arm binds the unmatched name as other and checks the action prefix for custom actions, sending the declared event with the page number. Other events pass through. The owned view gets the adapter as its sink, so every child pattern talks to it.

```mermaid
stateDiagram-v2
[*] --> Page1
Page1 --> Page2 : PAGE_NEXT
Page2 --> Page1 : PAGE_PREV
Page2 --> Page3 : PAGE_NEXT
```

## Early returns and the toolbar
Lines: 184-388
The component returns a loading-state, an error-state or an empty-state spec when the matching condition holds, each rendered through the registry. Tabs appear when more than one document is given: a tabs spec with ids like doc-0 and a tabChangeEvent that names the TAB event.

The toolbar uses bool then to build a spec only when it is shown. The left side has an icon and the title. The right side has zoom buttons and the zoom percentage, page buttons disabled at the bounds, divider boxes, download and print buttons and one badge button per custom action. Disabled flags come straight from comparisons such as page() <= 1.

```mermaid
flowchart LR
A[props] --> B[tabs spec]
A --> C[toolbar spec]
A --> D[body]
B --> E[root div]
C --> E
D --> E
```

## The body, root and use
Lines: 390-455
The body depends on the document type. A PDF becomes an iframe whose style applies a CSS scale transform and a compensating width so zoom works. HTML content is set with dangerous_inner_html, which inserts raw markup into the element. Anything else is shown as monospace text through a typography spec.

The root class uses a surface class unless the surface prop is none, and the root div spreads shared_root_attrs. DocumentViewerRenderer implements DioxusPatternRenderer and wraps Viewer in rsx with owned copies of props, view and registry. The registry module registers it by pattern name, and tabs, button, badge, loading-state, error-state and empty-state patterns do the rest of the drawing.
