## What this file is for
Lines: 1-45
MermaidDiagram renders a diagram from the body of a mermaid fenced block. The header explains the design: the mermaid library loads lazily on first use, so apps that never show a diagram do not pay for it. Diagram source is often written by an LLM, so a source that fails to parse is retried through repair candidates from the sibling mermaidSource module. Mermaid's own parser accepts or rejects each candidate, so a repair is one the parser vouched for. If nothing parses, the reader sees the source instead of a parser dump, and the raw message goes to a log.

A note says the container is filled through innerHTML because mermaid returns an SVG string, and the strict security level keeps the output sanitized. MermaidDiagramProps has a code string and a className.

## Lazy loading
Lines: 47-53
MermaidApi is a type taken from the mermaid module with typeof import, so no code is loaded for the type. mermaidModule is a module level variable that holds a Promise or null. loadMermaid uses the nullish assignment operator, which assigns only when the variable is null, so the dynamic import runs once and every caller shares the same Promise.

## The effect that renders
Lines: 55-107
The component is a memoised function. It reads the scoped mode and the canvas theme with hooks, keeps a ref to its container and a state flag for failure, and uses useId for a unique id. The effect starts an async function inside void, marked as intentionally unawaited. An active flag set to false in the cleanup stops stale results from being written after the inputs change.

The effect loads mermaid and initialises it with the strict level, the base theme, theme variables from mermaidThemeVariables, and suppressErrorRendering so the library does not paint its own error graphic. The element id for render is built from the React id with non alphanumeric characters removed, since the colon in useId output breaks selectors.

The loop goes over the original code followed by the repair candidates, using entries to get indexes. Each attempt awaits render inside try. On success it writes the svg into the container, records in a data attribute whether a repair was used, clears the failure flag and returns. On failure the catch keeps the first error, using the nullish assignment operator, and the loop moves on. If nothing worked, it logs a warning and sets the failure state.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Rendered : svg ok
Loading --> Retry : parse error
Retry --> Rendered : candidate ok
Retry --> Unrenderable : none left
```

## Rendering
Lines: 109-136
The container Box stays mounted even in the failure state, as the comment says, so a corrected code prop can render into it again through the ref. When unrenderable, a message and a CodeBlock with the source show above it, and the container is hidden with display none. The memo comparison checks only code and className. The markdown folder's MarkdownContent uses this component for mermaid blocks.
