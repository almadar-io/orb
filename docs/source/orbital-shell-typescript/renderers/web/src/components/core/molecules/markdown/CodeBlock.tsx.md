## What this file is for
Lines: 1-34
CodeBlock is the code viewer and editor molecule of the web renderer. It shows syntax highlighted code with a copy button, can show several files as tabs, can show a diff, can translate a program into other natural languages, and can turn into an editable surface. The header comment lists its events: COPY_CODE, and editor focus and blur. It also explains that the editor capability props are declarative bus listens, not emits.

The imports bring in layout primitives, tabs and state molecules, icons from lucide-react, and the language and colour helpers from the syntax and core packages. A type import from react-syntax-highlighter is used only for types, so it costs nothing at runtime.

## Loading the highlighter on demand
Lines: 35-143
The Prism highlighter is not imported directly. PrismModule is a type taken from the prism file with typeof import, and the module itself is loaded with a dynamic import inside loadPrismModule. The nullish assignment operator stores the Promise the first time, so every caller shares one load. Module level variables loadedPrism and programLanguagesRegistered are plain mutable state outside any component.

registerProgramLanguagesOnce adds the orb and lolo grammars only once the kernel evaluator exists, because those grammars read language packs installed with the kernel. usePrism is a custom hook that keeps the highlighter and a ready flag in state and starts the load in an effect. The cleanup sets an active flag to false so a late result is ignored. prismOrThrow throws an Error when a renderer runs before the load.

Languages outside the static set are fetched through a loader the app registers with registerCodeLanguageLoader, since a pre-bundled dependency could not code split a template literal import. loadPrismLanguage asks that loader and, if there is no grammar, registers the generic clike grammar under the language id. errorLineMap turns a record of line numbers to severities into a Map, using Object.entries and Number.

```mermaid
flowchart LR
A[usePrism] --> B[loadPrismModule]
B --> C[prism module]
A --> D[registerProgramLanguagesOnce]
E[registerCodeLanguageLoader] --> F[loadPrismLanguage]
```

## Palettes, fold regions and text helpers
Lines: 145-338
orbStyleOverrides and loloStyleOverrides are functions from a palette to a Record of CSS properties per token class. SyntaxScheme is the union light or dark, and SyntaxPalette is an indexed access type that reads the palette type out of ORB_COLORS. legibleStyle maps every colour through legibleColor so text meets contrast limits on the scheme's code surface. schemeStyles builds the three style sheets once per scheme and caches them in a Map. PLAIN_STYLES gives the colours used before the highlighter loads.

computeFoldRegions scans the code for brackets that span lines. It keeps a stack, skips characters inside double quoted strings, handles backslash escapes, and records a region when a closing bracket pops an opener on an earlier line.

Later in this part, withTokenTypes copies highlight nodes and keeps token classes as a data-token attribute, since inline styles drop the class names. For right to left code, splitLtrWords uses a global regular expression with matchAll to wrap each English word in an isolated left to right span, and withBidiIslands applies it through the tree, treating strings as plaintext islands. tokenClassAt and offsetUnderPointer use a TreeWalker over text nodes to map a character offset or a pointer position to a token or a text offset.

```mermaid
flowchart LR
A[code text] --> B[computeFoldRegions]
A --> C[withTokenTypes]
C --> D[withBidiIslands]
C --> E[tokenClassAt]
```

## Languages, types and props
Lines: 340-813
Constants for diagnostic colours and the editor line height come first, followed by more imports, including hooks for completion and assist and the BufferCodeBlock component. CODE_LANGUAGES is a long array marked as const, which makes it a readonly tuple of literal types. CodeLanguage is then derived with typeof and an indexed access, so the union and the list can never drift apart. CODE_LANGUAGE_SET is a Set of the same values. toCodeLanguage lowercases an info string, and passes unknown ids through so they can be loaded later.

The exported types follow: CodeViewerMode, EditorCaret, DiffLine, CodeViewerAction, CodeViewerFile and the buffer mode types CodeCursor, CodeSelection, CodeDecoration and CodePopover. CodeBlockProps is a very large interface extending A11yProps. Its fields are grouped: basic display, editing, viewer options, and event props typed with EventEmit for emits and EventListen for bus listens. JSDoc tags such as tier and notification are read by tooling elsewhere.

## Diff and overflow helpers
Lines: 815-910
generateDiff maps the result of computeLineDiff into DiffLine objects. DIFF_STYLES is a Record covering every DiffLine type. HIGHLIGHT_CAPACITY_BYTES is half a megabyte: above it the code is shown as plain text, because one highlight pass cannot be interrupted and a huge file would freeze the page. PlainCodeChunks splits such text into chunks of 400 lines with content-visibility auto, so the browser skips off screen layout while every line stays in the DOM for search and copy. overlayText adds a space after a trailing newline so the overlay and the textarea have the same height. useLanguageReady is a hook that loads a grammar and reports readiness.

## Shared highlight helpers and translation
Lines: 912-1015
resolveHighlightStyle picks the style sheet for a language, with orb and lolo getting their own overrides. plainCodeColorOf reads a colour from a style sheet with a fallback. buildLineProps returns a function that Prism calls for each line. It adds a data-line attribute, an optional class, a highlight style for a running step, and a coloured background and left border for an error or warning line. Returning a closure that captures its arguments is how it builds a configured callback.

translateProgram turns a lolo or orb source into a natural language using translateLolo and translateOrb from the syntax package. English and other languages pass through unchanged.

## The classic component: props and translation tabs
Lines: 1017-1202
ClassicCodeBlock is a memoised function component. Its destructuring lists defaults, including the editor event names EDITOR_FOCUS, MOTION, OPERATE, INSERT_TEXT and SET_MODE and the full lists of motions and operators. The lists are written out as literal arrays, and a comment in the file says a test keeps them in sync with the shared vocabulary. The leftover props are gathered as a11yRest.

Natural language tabs are used only for non editable blocks with two or more languages. State holds the chosen language, a translation cache keyed by source and language lives in a Map held by useMemo, and translateFor reads and fills it so switching tabs never re-runs the translator. The code direction becomes rtl only for the tab chrome. The component then reads the hooks it needs, sets up viewer state, computes the active file and its language, builds the diff lines, and decides whether it is in viewer mode.

```mermaid
flowchart LR
A[code prop] --> B[translateFor]
B --> C[translationCache]
B --> D[active code]
D --> E[viewer or standard render]
```

## Editable state, caret and assist
Lines: 1204-1445
Editable mode puts a transparent Textarea over a highlighted overlay. The textarea is uncontrolled: it uses defaultValue and a key, and a mirror state called editableValue feeds the overlay. A ref records the last code prop seen, so an echo of the user's own change does not remount the textarea, while a new prop does. handleEditableScroll copies scroll positions to the overlay and gutter.

handleEditableChange is the single change path for keystrokes and for capability edits. useEditorCapabilities, defined in a sibling file, handles listened events and returns the caret mode, undo and redo and the keys it wants captured. useCodeCompletion and useCodeAssist add keyword completion and model assistance. useMemo computes diagnostic ranges, remapped over edits, underline segments, the error line set and the gutter width. The ghost text is the model's suggestion or the rest of the selected keyword. handleEditableKeyDown emits a captured key as an event, offers the key to assist and completion, and handles go to definition and undo and redo shortcuts. A layout effect builds a hidden mirror copy of the textarea style to measure the caret position, the usual textarea caret technique.

## Memoised highlights and folding state
Lines: 1447-1735
Each highlight element is built with useMemo, so tokenizing happens only when its inputs change. The comments explain that doing it inline on every render could wedge the main thread. There are four: the editable overlay, the standard block, the viewer block and the diff rows. Each falls back to plain text when over capacity or before the highlighter loads. Diff rows each get their own highlighter instance, because one call cannot style per row backgrounds and keep the prefix outside the tokens.

Fold state is a Set of collapsed start lines. foldRegions and foldStartMap come from computeFoldRegions, and hiddenLines holds every line inside a collapsed region. Refs mirror the latest values so DOM click handlers read current state. An effect centres the highlighted range in the scroller and respects the reduced motion media query.

## Fold UI and copy behaviour
Lines: 1737-1895
A layout effect edits the DOM directly. It removes old toggles, hides folded lines, pads the remaining lines, and inserts a toggle span at each region start, plus a summary such as the count of hidden lines for a collapsed one. This avoids re-tokenizing when a fold toggles. Other effects save and restore horizontal scroll position and keep it updated with a passive scroll listener.

handleCopy writes to the clipboard and emits UI COPY_CODE with success or failure, and a timeout resets the copied flag. handleSelectionCopy fixes copying across folded regions: it finds the first and last line of the selection, expands the range over collapsed regions until nothing changes, and writes the full original text into the clipboard event.

## The viewer branch
Lines: 1897-1997
Guards come first: a loading state, an error state and an empty state return early. The viewer branch is used when there is a title, files, line numbers, a diff or actions. It wraps a Card in SelectionAnnotator, shows optional natural language tabs and file tabs, a toolbar with the title, a language badge, wrap and copy buttons and action badges, and a scroll region that shows either the diff rows or the highlighted code.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error
Loading --> Empty : no code
Loading --> Viewer : title or files or diff
Loading --> Standard : otherwise
```

## The standard and editable branches
Lines: 1999-2505
The standard branch draws a header with a language badge and a copy button that appears on hover. In editable mode, two absolutely positioned layers fill the box: a highlighted overlay first and the transparent textarea after it, so DOM order alone puts the text on top. The long comment explains the layout, stacking and scroll sync. The overlay holds the highlight, a go to definition underline, diagnostic underlines, ghost text, a block or underline caret and a hidden mirror. Beside it are a gutter with line numbers, a completion list box with role listbox, and handlers for change, scroll, selection, keys, pointer, focus and blur. Focus and blur report to the editor focus context and emit events.

Outside editable mode a scrolling div holds the highlighted element and the copy handler. Below, the diagnostic at the caret shows, and an assist bar lists suggestions with accept and request buttons.

## The memo check and the exported CodeBlock
Lines: 2507-2558
The second argument of React.memo compares each prop by hand, apart from the rest props. ClassicCodeBlock gets a displayName.

The exported CodeBlock is a second memoised component with one decision: when the cursor prop is defined it renders BufferCodeBlock, otherwise ClassicCodeBlock. A defined cursor is the switch for buffer mode. The markdown barrels and molecules index re-export CodeBlock and its helpers, and MarkdownContent and MermaidDiagram render it. Types and functions exported from this file are used by the rest of the renderer.
