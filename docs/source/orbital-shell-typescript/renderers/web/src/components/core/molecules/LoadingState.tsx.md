## What this file is for
Lines: 1-30

LoadingState is a React molecule in the web renderer of the TypeScript shell. It shows that something is loading, either as an inline spinner with text or as a full viewport boot loader for a page. Other molecules, such as DocumentViewer and GraphCanvas, return it from their loading branch.

The file imports a constant, LOADING_STATE_MARKER, from the core package, and the Spinner, Typography and layout atoms. LoadingStateProps extends A11yProps with a title, a message and a className, plus a full page flag, a list of messages shown in turn, the time each one stays up, an untilReady flag, and background and foreground colors. The comments describe untilReady as the page boot loader that covers the viewport until every scene canvas reports it is ready. It carries no loading state marker, so a prerendered page keeps it.

## The boot loader stylesheet
Lines: 31-49

READY is a long CSS selector string. It matches a body that has at least one scene canvas marked ready and does not have any scene canvas that is not marked ready, using the has and not pseudo classes. So the loader hides itself by CSS alone, without any script running.

bootCss builds a style text from the count of messages and the time each stays up. It makes a rule that hides the loader when READY matches, a rule for three animated dots, and a base set of rules. With fewer than two messages it stops there. With more, it computes the cycle length, the share of each message and a fade time, and writes keyframes where each line fades in, stays and fades out. Each line gets an animation delay that offsets it by its index, minus a lead so the first line is already visible at the start. A reduced motion media query turns animations off and shows the first line. The comments say that the lines are rotated by CSS alone so they play before any script runs.

The function builds strings with template literals and toFixed for the percentages, and joins the per line delay rules with Array.from and map.

```mermaid
flowchart LR
A[messages count] --> B[bootCss]
B --> C[Keyframes and delays]
B --> D[Hide when ready]
C --> E[style element]
D --> E
```

## The component
Lines: 50-96

LoadingState destructures its props with defaults of false for the flags and five thousand milliseconds for each message. The displayed message is the caller's or a translated Loading text.

When untilReady is set, the component renders a fixed, full screen Box with the status role, aria-live set to polite, a data attribute that the CSS targets, the given background and text colors, a style element with the generated CSS, an optional title, a Box with one Typography line per message, three dots drawn with i elements, and the message as a status text. Each line has an index data attribute that the generated rules use.

## The inline version
Lines: 97-130

Otherwise the component renders the normal loader. The outer Box uses the contents class so it adds no layout box, and it spreads the marker constant as an attribute with a computed key, the same trick EmptyState uses. Inside, a VStack centers a large Spinner, an optional title and the message. When the full page flag is set, the stack becomes a fixed overlay with a blurred background and an entry animation.

The marker lets other code in the crate find loading states. The component sets displayName. The Spinner and the translation hook are defined in the renderer core, and the verifier that reads the marker is defined elsewhere.

```mermaid
stateDiagram-v2
Boot --> Inline : untilReady false
Boot --> Overlay : untilReady true
Overlay --> Hidden : all canvases ready
```
