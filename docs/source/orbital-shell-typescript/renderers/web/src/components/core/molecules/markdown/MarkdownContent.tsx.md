## What this file is for
Lines: 1-37
MarkdownContent renders a markdown string with GitHub flavoured extensions and math. Code blocks go through CodeBlock, and the header says it emits no events and is display only. A note explains that react-markdown's components override needs native HTML elements, so this file uses raw tags where other files would use primitives.

It imports react-markdown, remark-gfm and remark-math, plus CodeBlock, SelectionAnnotator, MermaidDiagram and an annotation plugin from a lib folder. samePassthrough compares the DOM passthrough props of two prop objects key by key, and is used later by the memo check.

## URL handling and lazy math
Lines: 39-60
urlTransform wraps defaultUrlTransform from react-markdown: an img src beginning with data:image/ passes through, and every other URL keeps the safe-protocol filter. The test uses a regular expression with the i flag.

Math support loads lazily. The type RehypeKatexPlugin is taken from the katexPlugin module with typeof import, a type query that does not load the module. loadedKatex is a module level variable that caches the plugin. loadKatex returns the cached value in a resolved Promise, or does a dynamic import and caches the result. containsMath walks a tree recursively and returns true for math or inlineMath nodes. Optional chaining with some and a fallback to false handles nodes without children.

## Code and element overrides
Lines: 62-166
InPre is a React context holding a boolean. The pre override wraps children in InPre.Provider with true, so a code element that renders inside can tell it is a block. The Code component reads the context. A block with a language class of mermaid becomes a MermaidDiagram; any other block becomes a CodeBlock using toCodeLanguage on the captured language. Inline code stays a styled code tag.

STATIC_COMPONENTS is a Components object created once, and the comment says why: an inline map would give new component identities on each render and remount blocks while streamed content grows. It styles links, adding target blank and rel for http links, wraps tables in a scrollable group, and styles th, td and blockquote.

```mermaid
flowchart LR
A[pre] --> B[InPre true]
B --> C[Code]
C --> D[CodeBlock]
C --> E[MermaidDiagram]
```

## Props and the component body
Lines: 168-233
MarkdownContentProps extends A11yProps and has the content, a text direction, ask and note events typed with EventEmit, labels, annotations with an annotation event, and className.

The component is wrapped in React.memo with a custom comparison. A ref sawMath records whether the parse tree had math. A state variable holds the plugin once loaded, initialised lazily from the cache. detectMath is a small remark plugin made with useMemo that sets the ref. A useEffect then loads the plugin when math was seen, and uses a live flag so a late result is ignored after unmount, a cleanup pattern for async effects. The components object adds a mark override that renders a TextHighlight, with its parts read from the node properties.

## Rendering and memo check
Lines: 234-292
The body is a Box with the prose class and a style object that sets typography CSS variables, cast to React.CSSProperties because those custom property names are not in the normal type. ReactMarkdown receives the plugins: remarkMath, remarkGfm and detectMath, and rehype plugins for annotations and katex when present. If neither ask nor note events exist, the body is returned as is; otherwise it is wrapped in SelectionAnnotator. The second argument to memo compares every prop by value or identity and uses samePassthrough for the rest. The component has a displayName.

The markdown index re-exports this component. Other callers are outside this file.
