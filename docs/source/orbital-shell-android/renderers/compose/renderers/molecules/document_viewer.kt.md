## What this file is for
Lines: 1-41

This file renders a document viewer on Android: a toolbar with zoom, page and download controls over a body that shows a PDF link, markdown, HTML text or plain text. It is a molecule renderer in the Compose shell. Three private constants name the events it sends: page change, download and print.

DocumentViewerRenderer reads the theme palette, the platform's URI handler, a list of documents, a total page count, the title and extra action objects. Remembered state holds the zoom percentage, the current page, keyed on the page prop so a new page from the host replaces it, and the active document index. The shown document is the one at the active index, or the root props when the documents list is empty. Source, content and type each come from the document and fall back to the props through orEmpty and ifEmpty, a short way to supply defaults for strings.

```mermaid
flowchart LR
A[documents] --> B[active document]
C[root props] --> B
B --> D[src content kind]
```

## States and toolbar
Lines: 42-116

Four outcomes are chosen with if and else if: a loading state, an error state, an empty state when there is no source or content, and the viewer. The viewer shows a tab row when there are several documents.

The toolbar, shown unless showToolbar is false, has a title with an icon on the left and controls on the right. Zoom buttons are local and change the zoom by 25 within 50 and 200 using maxOf and minOf. With more than one page, previous and next buttons send the page event with the new page number, and update the local page by clamping it to the valid range. A download button, when allowed and a source exists, sends the download event and opens the address with the URI handler. A print button sends the print event. Extra actions are badges that send their event with the page.

```mermaid
sequenceDiagram
User->>Next button: tap
Next button->>Viewer: page plus one clamped
Viewer->>onEvent: DOCUMENT_PAGE_CHANGE
```

## The body
Lines: 117-135

The body depends on the kind. A PDF shows its title and an Open document button that opens the source with the URI handler, since the file is not drawn inside the app. Markdown is drawn with MarkdownContentRenderer in a scrolling Column. HTML is converted to plain text with android.text.Html.fromHtml, and any other kind is shown as is, in monospace, with the text size chosen from the zoom factor through a chain of if and else if.

The pattern registry, defined elsewhere, maps the pattern name to this function.
