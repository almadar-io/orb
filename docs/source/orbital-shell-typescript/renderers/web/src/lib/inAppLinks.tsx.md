## What this file is for
Lines: 1-17
This file intercepts link clicks inside a hosted program, such as a preview or a guest view, so that a click becomes the program's own navigation and not the host page's. It imports useEffect, the RefObject type, useHref from react-router-dom, and the logger, with a logger named for the runtime navigation namespace.

HostHrefBaseProbe is a React component that renders nothing. It calls useHref with the root path to learn how the host router writes its root: a slash, a hash form or a base name. A useEffect reports it through the onBase callback when it changes. The component returns null, and its return type says so. It exists so a hook value can be passed upward from a component placed under the router.

## Decoding an app path
Lines: 18-27
appPathFromHref turns an href into the app path it points at, using the host router's own encoding. It strips a trailing slash from the base, returns the root path when the href equals the base, returns null when the href does not start with the base followed by a slash, and otherwise slices the base off. Returning null as a distinct value means the href was not one the host router produced.

```mermaid
flowchart LR
A[href and base] --> B[appPathFromHref]
B -->|inside app| C[app path]
B -->|outside| D[null]
```

## Options and the interceptor
Lines: 28-81
InAppLinkOptions has four fields: enabled, isolated for a sandbox, the host base, and an onPath callback. LINK_SCOPE is a data attribute name that marks a box intercepting links.

useInAppLinkInterceptor is a custom hook. Its effect gets the element, marks it with the scope attribute, and adds a click listener in the capture phase, which runs before React handlers and native navigation. The handler finds the nearest anchor, and ignores it unless the innermost marked box around it is this element, so a nested guest box owns its own links; capture runs outermost first, and the outer box leaves such a link alone. It reads href or a to attribute, classifies external links by prefix, and decodes an app path for the rest.

In isolated mode a link that is not an app path is blocked, with external ones opened in a new tab with noopener and noreferrer. A non-isolated link that is not an app path is left to the browser. Otherwise it calls preventDefault and onPath. The comment says only the default action is lost, so the link's own handlers, such as a drawer closing, still run. The effect's cleanup removes the listener and the attribute, and the dependency list lists every value the closure uses.

Preview and guest view components in the renderer, defined elsewhere, use the probe and the hook.
