## What this file is for
Lines: 1-53
DocPagination shows previous and next links at the bottom of a documentation page. The header says it is composed from HStack, Box, VStack, Icon and Typography atoms. The imports include React, A11yProps, domPassthrough, cn, the atoms, useTranslate and DOC_NAV_CARD_HOVER from lib/doc-nav-classes, a shared class string for navigation card hover.

DocPaginationLink has a label, an href and an optional category. DocPaginationProps extends Omit<React.AriaAttributes, keyof A11yProps> and A11yProps, a pattern seen across this folder: the Omit removes keys that A11yProps already defines from the generic aria attributes, so the two interfaces do not clash. The JSDoc tags @role, @tokens, @contrast and @motion describe the component for design tooling. Props are optional prev and next links and a className.

linkCardStyles is an array of class strings joined with a space. Building the string from an array makes each class easy to read and edit, and DOC_NAV_CARD_HOVER is included from the shared constant.

```mermaid
classDiagram
DocPaginationProps --|> A11yProps
DocPaginationProps --> DocPaginationLink : prev
DocPaginationProps --> DocPaginationLink : next
```

## The component
Lines: 55-68
DocPagination is a plain function. It calls useTranslate and returns null when neither link exists, so a page with no neighbours shows nothing. The root HStack has role navigation, an aria-label from the rest props or a translated default, the forwarded DOM attributes, space between the two cards and a full width. Note that role and aria-label are placed before the spread of domPassthrough, so a caller can still override them.

## The previous and next cards
Lines: 69-126
When prev exists, it renders a ghost Button with the href, so it is drawn as a link, with the card styles. Inside, an HStack shows a left arrow Icon and a VStack with an optional category caption and the label. The group class lets the child icon and text change colour on hover, with the group-hover classes. When prev is missing, an empty flexible Box takes its place, which keeps the next card on the right.

The next card mirrors this: right aligned text, the label block first and a right arrow Icon after it. The same Box placeholder appears when there is no next link. The conditional ternary expression with a null branch for the optional category is the usual way to leave something out in JSX.

```mermaid
flowchart LR
A[prev link] --> B[Left card]
C[next link] --> D[Right card]
E[empty side] --> F[Box placeholder]
```

## How the rest of the crate uses it
Lines: 126-126
The function is exported by name and sets no displayName, since a named function declaration already has a name. Doc page layouts place it below the content. The shared class constants and the atoms are defined elsewhere.
