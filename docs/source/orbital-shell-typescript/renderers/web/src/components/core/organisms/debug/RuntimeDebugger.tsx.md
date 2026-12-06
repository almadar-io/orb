## What this file is for
Lines: 1-38

RuntimeDebugger is the main debug panel of the web renderer. The header says a reader presses the backtick key to toggle it, and that it shows traits, ticks, entities, events, guards, verification checks, a transition timeline and the health of the server bridge. A verify mode shows the followed trait's code beside its live state machine.

The imports show the layout of the debug folder. Data comes from the useDebugData hook in the hooks folder, and each tab is a component in the tabs folder. MachinePanel is the sibling file for the verify view. Tabs, Button, Card, Badge and Typography are UI parts, createPortal comes from react-dom, and a CSS file is imported for styling, which is a side-effect import.

## The verify panel
Lines: 39-139

VerifyModePanel is a function component with an inline object type for its props: a class name, the accessibility attributes, the failed check count, the transitions, a trait state string, server and local counts, and optional schema, describe, behavior and dependencies. Inline prop types are fine for a private component with one caller.

It keeps an expanded flag with useState, defaulting to true because a collapsed strip would be of no use in screenshots. It looks for a host element with the id runtime-debugger-portal using document.getElementById, guarded by a typeof document check so server-side rendering does not fail. The long comment explains why only that host container is honored: an earlier fallback to the slot system's own HUD slot placed the panel inside a possibly short scroll area instead of pinning it to the viewport.

The panel is a div with the host's a11y attributes and class names joined with cn. A button acts as the status bar: it toggles the expanded state, carries aria-expanded and an aria-label, and shows a Badge with the failed count or OK, the local and server counts, and the trait states. When expanded, the body shows MachinePanel if a schema exists, and otherwise a TransitionTimeline. The function returns the panel through createPortal when a host exists, and as plain inline output otherwise, so the same element tree is used in both cases.

```mermaid
flowchart LR
A[VerifyModePanel] --> B[MachinePanel]
A --> C[TransitionTimeline]
A --> D[Portal host]
```

## Props and state
Lines: 141-210

RuntimeDebuggerProps lists the position, a default collapsed flag, a class name, the mode (floating, inline or verify, as a literal union), a default tab, and the verify panel's schema, describe function, behavior and dependencies.

RuntimeDebugger takes these with defaults, and the rest of the props go to domPassthrough. Two useState values hold the collapsed flag and the visibility flag. Visibility starts true for inline and verify modes, and otherwise follows isDebugEnabled from a lib module. useDebugData supplies all the data.

The first useEffect subscribes to onDebugToggle, which returns an unsubscribe function, so it is also the cleanup. The second adds a keydown listener to the window for the backtick key, ignoring the key while the target is an input or textarea, and removes the listener in its cleanup. The dependency arrays list the values each effect reads, so the effects re-run when those change. When not visible the component returns null.

## Building the tabs
Lines: 212-278

positionClasses is an object that maps each position to Tailwind classes. The verification summary gives a failed count. tabItems is an array typed as TabItem[] with nine entries: dispatch, verify, timeline, bridge, traits, ticks, entities, events and guards. Each has an id, a translated label, an optional badge and the content element.

Badges use the pattern value or undefined, so that a zero count shows no badge. The verify label changes when checks have failed. The guard tab counts failed evaluations by filtering for a false result. Inline callback parameter annotations spell out the shape they use.

## Three display modes
Lines: 280-435

Inline mode returns a block with a Card whose header is a pressable toggle built with pressableProps, an arrow glyph, and a badge that shows failed checks, the trait count, or idle. The Tabs component, in its pills variant, appears only when expanded.

Verify mode builds a string from each trait's name and current state, splits the transitions by whether they have a server response, and returns VerifyModePanel with the counts.

Floating mode returns a fixed div with a very high z-index. Collapsed, it shows a small button with the letter V, with a red dot when checks failed. Expanded, it shows a Card with a header, a close button, the Tabs, and a footer with the keyboard hint. displayName is set at the end.

How the crate uses it: the debug index re-exports this component, and it is also in the component registry. A host mounts it in a page and can pass the program's schema, so the verify panel can draw machines.
