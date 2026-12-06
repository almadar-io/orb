## What this file is for
Lines: 1-19
VersionDiff is a React molecule in the web renderer of the TypeScript shell. It shows a line diff between two versions of a text, either side by side or inline. It takes two kinds of input: a list of whole revisions that it diffs itself, or a list of hunks that were already computed, such as one git commit.

The file starts with a use client directive, which marks it as client-side code. It then imports types from the core package and a set of UI primitives (Card, Typography, Button, Badge, Icon, Box, Select, VStack, HStack) from the renderer's core barrel. The diff algorithm itself is not here: computeLineDiff comes from a lineDiff module elsewhere.

## Data types and props
Lines: 20-100
DiffRevision, DiffLine, DiffHunk and VersionDiffView are plain exported types. DiffLineType is a union of string literals: added, removed, unchanged and context. A union of literals is a closed set that the compiler can check exhaustively.

VersionDiffProps extends A11yProps and has many optional fields. The revisions prop accepts either a typed readonly array or EventPayloadValue, the loose shape that a render-ui binding delivers at runtime. The callbacks such as onSelectBefore are paired with event props such as selectBeforeEvent, typed with EventEmit and a payload shape, so the component can also report changes through the event bus.

Because revisions may be loosely typed, the file defines isDiffRevision, a type guard. Its return type value is DiffRevision tells the compiler that a true result narrows the type. toRevisions uses Array.isArray and the guard to build a clean array, and returns an empty one otherwise. firstValue narrows a string or string array to one string.

```mermaid
flowchart LR
A[EventPayloadValue] --> B[isDiffRevision]
B --> C[toRevisions]
C --> D[DiffRevision list]
```

## Row model and collapsing unchanged lines
Lines: 102-146
DiffRow is a discriminated union: a header row, a line row, or a gap row. The kind field is the tag, and a match on it lets the compiler know which other fields exist.

CONTEXT_LINES is 3 and MIN_HIDDEN is 4. collapseUnchanged walks the rows with two indices. For each run of unchanged lines it keeps three lines next to a change and replaces the middle with one gap row that carries a count. A run that would hide fewer than four lines stays open, and so does a run whose id is in the expanded set, a ReadonlySet of numbers. The function returns a new array and never mutates its input.

INLINE_STYLES is a Record keyed by DiffLineType. Using Record over the union means every line type must have an entry, or the compiler complains.

## The component state and memoised data
Lines: 148-246
VersionDiffInner is a function component typed React.FC. It destructures its props and gathers the leftover ones in rest. It uses the useTranslate and useEventBus hooks from the core barrel.

State comes from useState: the internal before and after ids, the active view, and the expanded set. The ids can be controlled by the beforeId and afterId props: the component uses the prop when given, and its own state otherwise. A useEffect resyncs the view when the prop changes and clears the expanded set when the rows change.

useMemo caches derived values: the cleaned revisions, the before and after revisions found by id, the rows, the collapsed rows called shown, and the added and removed counts. The rows come from hunks if present, otherwise from computeLineDiff. The handlers use useCallback, which keeps a function identity stable between renders as long as its dependency list is unchanged. Each handler calls the optional prop callback and emits a UI-prefixed event on the bus when an event name was supplied.

```mermaid
flowchart LR
A[hunks] --> C[rows]
B[revisions] --> D[computeLineDiff]
D --> C
C --> E[collapseUnchanged]
E --> F[shown]
```

## Rendering helpers and the view
Lines: 248-446
renderHeader, renderGap and renderColumn are closures defined inside the component, so they can read its state. The gap button calls setExpanded with a functional update that copies the set and adds the gap id, which is how state is updated immutably.

renderColumn hides added lines on the before side and removed lines on the after side, and colours changed lines. The returned JSX has a toolbar with two Select pickers, language and count badges, a view toggle and an optional revert button. A second bar shows author and timestamp, and the main region is either an empty message, a two-column grid, or one inline list with two line number columns and a prefix. Text goes through the t function for translation. domPassthrough filters the leftover props before they reach the Card.

## Export and use in the crate
Lines: 448-449
The component is exported wrapped in React.memo, which skips re-rendering when the props are shallowly equal, and given a displayName for debugging. Other parts of the molecules folder re-export it through the molecules index. This file does not show who renders it; a render-ui binding is the likely caller, given the payload typing.
