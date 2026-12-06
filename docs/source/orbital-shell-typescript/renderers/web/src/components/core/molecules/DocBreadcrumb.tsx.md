## What this file is for
Lines: 1-38
DocBreadcrumb is a small breadcrumb for documentation pages, composed from HStack, Typography and Icon atoms. It is simpler than the general Breadcrumb in the same folder: it has no event emission, no navigation stack and no collapsing.

The imports are the A11yProps type, React, cn, Box, Button, HStack, Typography, Icon, useTranslate and domPassthrough. DocBreadcrumbItem has a label and an optional href, which the comment says is omitted for the current item. The JSDoc above DocBreadcrumbProps has tags @role navigation, @tokens, @contrast and @motion, which design tooling reads to check accessibility and theming. DocBreadcrumbProps extends A11yProps with a required items list, where the last item is the current page, and an optional className.

```mermaid
classDiagram
DocBreadcrumbProps --|> A11yProps
DocBreadcrumbProps --> DocBreadcrumbItem : items
DocBreadcrumb --> DocBreadcrumbProps
```

## The component
Lines: 40-94
DocBreadcrumb is an arrow function typed React.FC<DocBreadcrumbProps>. It gets t from useTranslate. The root Box forwards DOM attributes, has role navigation, and an aria-label that comes from the rest props or a translated default.

An HStack with wrap maps the items. For each item, isLast is computed from the index. Inside a React.Fragment keyed by index, a chevron Icon precedes every item except the first. The label is shown in one of two ways. The last item, or an item without an href, is plain Typography rendered as a span, in a foreground colour with medium weight for the last one and muted otherwise. Other items are link-variant Buttons that carry the href, so they render as anchors.

The condition isLast || !item.href means that an item without a link is never a dead link, since it is drawn as text. The Button with variant link and an href is how the renderer makes a real anchor. displayName is set at the end.

```mermaid
flowchart LR
A[items] --> B[chevron separator]
A --> C[Typography current]
A --> D[Button link]
```

## How the rest of the crate uses it
Lines: 96-96
Documentation page layouts mount DocBreadcrumb above the article. It is one of a family of doc molecules in this folder, with DocPagination, DocSearch, DocSidebar and DocTOC. The core barrel atoms and the translation keys are defined elsewhere.
