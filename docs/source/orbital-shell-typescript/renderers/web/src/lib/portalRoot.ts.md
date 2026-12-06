## What this file is for
Lines: 1-6
This file provides the one shared DOM node that portaled content mounts into. Its header lists modals, menus, tooltips and slots, which all appear above the host page. The root carries no theme, since each portal brings its own through ThemedPortal. It lives in lib so UISlotRenderer and the molecules share it without a circular import.

## PRERENDERED_MARK
Lines: 8-9
PRERENDERED_MARK is an exported constant holding the attribute name data-orb-prerendered. The comment says the prerender snapshot sets it on the portal root it serialized, and that the live render replaces the static content in the same way it replaces the node with id root. This is how a statically produced page hands over to the running app.

## getOrCreatePortalRoot
Lines: 11-26
The function looks up the element with id ui-slot-portal-root. If it exists and carries the prerender mark, it empties it with replaceChildren and removes the attribute, so stale serialized content never stays. If there is no element, it creates a div, gives it the id, sets position relative and a z-index of 9999 so it stacks above the page, and appends it to the body. It returns the element. The let variable root is reassigned, and TypeScript narrows its type after the null check so the return type is HTMLElement. The function is idempotent: repeated calls return the same node.

```mermaid
stateDiagram-v2
[*] --> Lookup
Lookup --> Cleared : has prerender mark
Lookup --> Created : not found
Cleared --> Ready : children removed
Created --> Ready : appended to body
Ready --> [*]
```

## How the crate uses it
Lines: 25-26
Portal components such as UISlotRenderer and the molecules named in the header call getOrCreatePortalRoot and render into the returned node. Those components are defined elsewhere.
