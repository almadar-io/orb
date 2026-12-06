## What this file is for
Lines: 1-58

This file defines RichTextEditor, a visual document editor built on one contentEditable element. The author types straight into it, uses toolbar buttons for bold, headings and lists, and can type markdown shortcuts that convert as they write. Content comes in as HTML and goes out as sanitized HTML. It sits in the web renderer's molecules folder and uses Box and Button atoms, many icons from lucide-react, and the event bus.

RichTextEditorProps extends A11yProps with value, onChange, a changeEvent typed EventEmit with a value payload, readOnly, placeholder, showToolbar and className. CHANGE_DEBOUNCE_MS is 400 milliseconds. The header explains the timing: changes are debounced while typing and flushed on blur, so a click on a neighboring Save button always sees the latest content.

## The HTML sanitizer
Lines: 59-155

ALLOWED_ATTRS is a Record from tag name to a readonly list of attributes each tag may keep: links keep href, images keep src and alt, and everything else keeps none. DROP_TAGS is a Set of dangerous tags, such as script and iframe, whose whole subtree is removed.

safeUrl trims a string, accepts anchors and root-relative paths, and otherwise accepts only urls that start with one of the allowed schemes, returning null if none match. Returning a string or null makes failure an explicit value the caller must handle.

sanitizeNode walks the children of an element recursively. It copies the children into an array with Array.from first, because the live list changes as nodes are removed. A dropped tag is removed. A tag missing from the allowlist is unwrapped: its own children are sanitized and then replace it using replaceWith and a spread of the child nodes. For allowed tags, each attribute not on the list is removed. An href is checked with web schemes and mailto, and a src with web schemes and data image urls; an image with a bad src is removed entirely.

sanitizeRichHtml is exported. It returns an empty string for non-string input or when there is no window or DOMParser, parses the HTML with DOMParser into a separate document, so nothing runs, sanitizes the body, and returns an empty string for content with no text, image or rule. It strips zero-width spaces, which the editor uses as caret landing pads. htmlIsEmpty applies the same emptiness test to a live element.

```mermaid
flowchart LR
A[sanitizeRichHtml] --> B[DOMParser]
B --> C[sanitizeNode]
C --> D[safeUrl]
C --> E[DROP_TAGS]
```

## Markdown rules and styles
Lines: 156-269

MD_BLOCK_PREFIXES maps a line prefix such as the hash sign, the greater-than sign, three backticks, a dash or the text 1. to a rule. The rule type is a union with a kind field, a discriminated union: block rules carry a tag, list rules carry an execCommand name. closestBlock climbs parent nodes from a node to the root and returns the first element whose tag is in BLOCK_TAGS.

MD_INLINE_RULES is a readonly array of objects with a RegExp and a wrap tag, for bold, italic and code. Each pattern ends with a dollar sign so it matches only when the closing marker was just typed, and the italic pattern captures a leading character to avoid matching the double-star case.

RICH_TEXT_CSS is a template string of scoped styles, because, as the comment says, no Tailwind prose plugin is part of any build, so the editor carries its own typography. RichTextStyles renders it in a style element.

The next types describe the toolbar: InlineCommand and BlockTag are unions, ToolbarState is an interface of booleans and an optional block tag, and IDLE_TOOLBAR is the all-false value. readToolbarState reads the current selection, returns idle if the caret is outside the editor, climbs from the anchor node to find a heading, quote, pre or link ancestor, and asks document.queryCommandState for the inline and list states.

```mermaid
classDiagram
MD_BLOCK_PREFIXES --> closestBlock : finds block
ToolbarState <|-- IDLE_TOOLBAR
readToolbarState --> ToolbarState : returns
```

## The toolbar button and editor state
Lines: 270-352

ToolbarButtonProps takes an icon component type, a label, an active flag and an onExec callback. ToolbarButton renders a ghost Button. It acts on mouse down, not click, and calls preventDefault there, so the browser does not move focus out of the text and lose the selection.

RichTextEditor holds a ref to the editable element, the toolbar state, and an empty flag computed with a lazy useState initializer. Callback props are stored in refs and updated in an effect, so debounced functions use the latest ones without being recreated.

emitNow sanitizes the element's innerHTML, calls onChange and emits UI: plus the change event with the value. scheduleEmit resets a timer for the debounce, and flushEmit cancels the timer and emits at once if one was pending. An effect whose body returns a cleanup function flushes pending content on unmount.

```mermaid
stateDiagram-v2
[*] --> emitTimerRef : scheduleEmit
emitTimerRef --> [*] : emitNow
emitTimerRef --> [*] : flushEmit
```

## Syncing, shortcuts and commands
Lines: 353-560

One effect pushes the value prop into the element, only when the editor does not have focus, so typing is never overwritten. An empty value is seeded with a paragraph containing a break, so block commands have a block to act on. Another effect sets defaultParagraphSeparator to p through document.execCommand, an older browser API that applies formatting to the current selection. A third listens for selectionchange on the document and refreshes the toolbar, with cleanup.

tryInlineMarkdown works on the text before the caret. For each rule it runs the RegExp, extracts the inner text, builds a Range around the match, replaces it with an element such as strong, and inserts a zero-width space text node after it, then moves the caret there so typing continues unformatted. It returns true when it converted something.

tryBlockMarkdown runs when space is pressed. It checks that the text node is the first child of its block, looks up the typed prefix in the rule table, deletes the prefix and, for lists, builds the list and list item by hand because the comment says Chrome's insertUnorderedList merges neighboring paragraphs. For blocks it calls formatBlock.

afterEdit runs after every change. It tries inline markdown, updates the empty flag and toolbar, and schedules the emit. handleKeyDown intercepts space for block markdown. execInline, execBlock and execList wrap document.execCommand, and pressing an active heading again returns the line to a paragraph. execLink either removes a link or prompts for a url, validates it and falls back to adding https. execImage saves the current Range, because the file dialog blurs the editor, and opens a hidden file input. handleImageFile reads the file with FileReader as a data url, restores the range, inserts the image and calls afterEdit. execRule inserts a horizontal rule.

```mermaid
sequenceDiagram
onInput->>afterEdit: typed text
afterEdit->>tryInlineMarkdown: check closing marker
afterEdit->>scheduleEmit: debounce
scheduleEmit->>emitNow: after CHANGE_DEBOUNCE_MS
emitNow->>eventBus: UI change event
```

## Rendering and the crate
Lines: 561-636

In read-only mode the component renders the sanitized value with dangerouslySetInnerHTML, which is safe only because the sanitizer has run. In edit mode it renders the styles, a hidden file input, an optional toolbar of ToolbarButtons with dividers and the editable Box. The Box has contentEditable, role textbox, a placeholder in a data attribute that Tailwind data-variant classes display when the empty flag is true, and handlers for input, key down and blur.

sanitizeRichHtml is exported along with the component, so other files can sanitize the same way. Callers are defined elsewhere.
