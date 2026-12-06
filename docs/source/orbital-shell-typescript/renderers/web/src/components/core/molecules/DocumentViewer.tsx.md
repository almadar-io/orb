## What this file is for
Lines: 1-40

DocumentViewer is a React component in the web renderer of the TypeScript shell. It shows a PDF, an HTML string, or plain text inside a frame with an optional toolbar for zoom, paging, download and print. The header comment lists the contract every renderer component follows: bind to an entity, emit UI events through the event bus, accept isLoading and error props, and take a className.

The imports show how the file is built from smaller parts. It uses the layout and text primitives from the renderer core, three state components next to it (LoadingState, ErrorState, EmptyState), a Tabs molecule, and icons from the lucide-react library. Types such as A11yProps, EventKey and AssetUrl come from the core package. Importing a type with the type keyword keeps it out of the compiled output.

## Types and props
Lines: 41-90

DocumentType is a string literal union of pdf, text, html and markdown. DocumentAction holds a label, an optional event key, an optional navigation target and a variant. DocumentItem describes one tab of a multi document view with a label, a source, inline content and a document type.

DocumentViewerProps extends A11yProps and lists the knobs: a surface mode, title, source, content, type, page counts, height, flags for toolbar, download and print, an actions list, a documents list, isLoading, and an error. The arrays are typed readonly, which tells the compiler that this component will not mutate what the caller passes in. The error is a UiError or null, a type defined elsewhere in the renderer core.

## State and event handlers
Lines: 91-153

DocumentViewer is typed as React.FC of its props and destructures them with defaults: the type defaults to pdf, height to 600, and the toolbar to shown. A default value in a destructuring pattern applies only when the prop is undefined.

The hooks come first. useContentSurface decides whether the block paints its own surface, useEventBus gives the emitter, and useTranslate gives the translate function. Three useState calls hold the zoom percentage, the current page, and the index of the active document tab.

Each handler is wrapped in useCallback with a dependency list, so the function keeps its identity until a listed value changes. handleAction emits UI followed by the action's event with the current page. handleDownload picks the active tab's source or the main one, emits a download event, and opens the URL in a new window. handlePrint emits an event and calls window.print. The zoom handlers use the functional form of the setter with Math.min and Math.max to clamp between 50 and 200. The paging handlers clamp the page and emit a page change event.

```mermaid
flowchart LR
A[Toolbar button] --> B[Handler]
B --> C[State update]
B --> D[Event bus emit]
```

## Early returns and active document
Lines: 154-192

The render has an ordered series of early returns. Loading shows LoadingState, an error shows ErrorState with the error message, and a missing source and content shows an EmptyState with a file icon. Each uses a translated string. This guard pattern keeps the main path of the function free of nesting.

The active document is found with optional chaining and the nullish coalescing operator: the tab's value wins, and the top level prop is the fallback. tabItems is built by mapping documents to the TabItem shape, with null content because this component renders the body itself.

## Choosing how to render the content
Lines: 193-232

renderContent is a local function with three cases. A PDF with a source uses an iframe, which the comment calls necessary, and zoom is applied with a CSS scale transform and a compensating width of 10000 divided by the zoom. An html document uses a Box with dangerouslySetInnerHTML, React's explicit escape hatch for raw markup, and the font size follows the zoom. Everything else, including markdown, shows as pre-wrapped text in a monospace Box. Markdown is not rendered as markdown here.

```mermaid
flowchart LR
A[Active type] --> B[PDF iframe]
A --> C[HTML box]
A --> D[Text box]
```

## The frame and its use
Lines: 233-320

The final return calls contentSurface.provide with the tree, which wraps it in a surface context so nested blocks know a surface is already painted. Inside are optional tabs shown only when more than one document exists, the toolbar, and the content area. The tab change handler parses the index back out of the id string with parseInt.

The toolbar has a title, zoom buttons with the zoom value, paging buttons shown when totalPages is over one and disabled at the ends, then download, print and action badges. The component ends by setting displayName, which helps debugging tools show a readable name.

The renderer registers this component so a program's document pattern can reach it. How that registration works, and who answers the DOCUMENT events, is defined elsewhere in the crate.
