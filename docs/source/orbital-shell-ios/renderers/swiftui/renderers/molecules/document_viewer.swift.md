## What this file is for
Lines: 1-28
This file draws a document viewer on iOS for PDF, HTML and plain text documents, with zoom, paging and download tools. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. The import of PDFKit on line 6 brings in Apple's PDF framework.

AtomPDFSurface is a struct that conforms to UIViewRepresentable, the SwiftUI protocol that wraps a UIKit view. makeUIView creates a PDFView with auto scaling, and updateUIView loads the document from a source string. A file URL loads synchronously with PDFDocument(url:). A remote URL is fetched with URLSession's dataTask, and the closure, which runs off the main thread, hops back with DispatchQueue.main.async before it sets the document, because UIKit views must change on the main thread. The resume call starts the task.

```mermaid
flowchart LR
A[source string] --> B[URL]
B -->|file| C[PDFDocument]
B -->|remote| D[download]
D --> C
C --> E[PDFView]
```

## The viewer view and its state
Lines: 30-79
DocumentViewerMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure, the theme and the system openURL action from the environment. Its State holds a zoom percent, the current page and the active document index. Event names for page change, download and print are constants. The init seeds the page from the currentPage prop.

Computed properties pick the current document, and then the source, the text and the kind from it or from the props. The expressions use Optional map and flatMap, so an empty string falls back to the props value. The body shows a loading state, an error state, an empty state or the viewer: an optional document switcher, an optional toolbar with a divider, and the content on a muted background.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Loading --> Empty : no source or text
Loading --> Viewing : ready
```

## The switcher and the toolbar
Lines: 81-148
The switcher draws a button per document when there is more than one, and its closure sets the active index locally. The tool method builds an icon ButtonRenderer child from an icon, a label, an optional event and payload, a disabled flag and a run closure, with the closure as a trailing closure. The toolbar uses it to build zoom out and zoom in, which change the zoom by 25 within 50 and 200; previous and next page buttons, shown only when more than one page exists, which change the page and send the page change event with the new page; a download button that sends the download event and also calls openURL with the source when it is a valid URL with a scheme; a print button; and any extra actions from the props, each with the current page as payload.

## Content and the entry point
Lines: 150-183
content works out the height from a height prop, either a string length or a number defaulting to 600. A pdf with a source is drawn with AtomPDFSurface, scaled by the zoom and clipped. Other kinds use AlmadarBoundedScrollView, a helper defined elsewhere, showing HTML as plain text through AtomKit.plainHTML or the text in a monospaced AtomMonoText, also scaled and clipped. DocumentViewerRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as Viewer toolbar
participant K as onEvent
U->>V: next page
V->>V: page increases
V->>K: DOCUMENT_PAGE_CHANGE with page
```
