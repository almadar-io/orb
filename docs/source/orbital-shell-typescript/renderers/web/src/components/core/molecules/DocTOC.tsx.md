## What this file is for
Lines: 1-42
DocTOC is a table of contents with active section highlighting, composed from Box, VStack and Typography atoms. It sits beside a documentation article and lists the headings as links. The imports include cn, A11yProps, domPassthrough, the atoms, useTranslate and DOC_NAV_RULE_HOVER from lib/doc-nav-classes.

DocTOCItem has an id, which is the id of the heading element to link to, a label and a numeric level, where 2 is an h2 and 3 an h3. DocTOCProps extends Omit<React.AriaAttributes, keyof A11yProps> and A11yProps, a pattern used across the doc molecules to avoid clashing keys, and carries JSDoc tags such as @role navigation and @motion css that design tooling reads. It has the items, an optional activeId and a className.

```mermaid
classDiagram
DocTOCProps --|> A11yProps
DocTOCProps --> DocTOCItem : items
DocTOC --> DocTOCProps
```

## The component
Lines: 44-90
DocTOC is an arrow function typed React.FC<DocTOCProps>. The root Box has role navigation and a translated aria-label, then the spread of domPassthrough, which lets the caller override either.

Inside a VStack, each item maps to a ghost Button whose href is a fragment link, a hash followed by the heading id. The active flag is true when the item id equals activeId. aria-current is set to location for the active item, and undefined otherwise, which makes React leave the attribute out. The indent is a small class chosen with a comparison, items at level 3 or deeper are indented and h2 items are not.

The class list is built with cn. A heavy left border acts as a rule: it is accent coloured and the text is foreground for the active item, and transparent with muted text for the rest, turning to a border colour on hover. The label is a caption Typography rendered as a span, with medium weight when active. The colour is inherited so the Button decides it.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Active : activeId equals item id
Active --> Idle : another item becomes active
```

## How the rest of the crate uses it
Lines: 90-90
displayName is set at the end. The component does not compute the active heading itself. A documentation layout watches the scroll position, or an intersection observer defined elsewhere, and passes activeId down. The items come from the headings of the rendered content. The shared class constants and the Button atom are defined elsewhere.
