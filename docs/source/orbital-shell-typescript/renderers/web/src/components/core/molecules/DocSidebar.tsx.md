## What this file is for
Lines: 1-44
DocSidebar is a collapsible navigation sidebar for documentation. The header says it renders a nested item tree with expand and collapse per category and highlights the active item. It is not a generic nav: it owns documentation specific behaviour such as uppercase category headers, indented children and the active highlight.

The imports include useState, A11yProps, cn, domPassthrough, atoms, useTranslate and three shared class constants from lib/doc-nav-classes: DOC_NAV_ROW_ACTIVE, DOC_NAV_ROW_HOVER and DOC_NAV_ROW_IDLE. DocSidebarItem has a label, an optional href, optional nested items and an active flag. The interface refers to itself in its items field, which makes it a recursive type that can describe a tree of any depth. DocSidebarProps extends Omit<React.AriaAttributes, keyof A11yProps> and A11yProps, with JSDoc tags for tooling, an items list and a className.

```mermaid
classDiagram
DocSidebarProps --|> A11yProps
DocSidebarProps --> DocSidebarItem : items
DocSidebarItem --> DocSidebarItem : items
```

## The recursive category component
Lines: 46-95
DocSidebarCategoryProps takes an item and a depth. DocSidebarCategory is a component that renders itself for children, so recursion in the data matches recursion in the components. Its expanded state starts from a lazy initializer that checks whether any descendant is active. The check uses a named function expression, hasActive, which calls itself through the name, so a category opens by default when the current page is inside it. The expression ends with the nullish operator to turn undefined into false.

When the item has children, it renders a ghost Button as the header with aria-expanded, a chevron that points down or right, and an uppercase small label. Clicking toggles the state through the functional form. When expanded, it maps the children into more DocSidebarCategory elements, passing depth plus one.

## Leaf items
Lines: 97-125
A leaf has a label that is semibold when active. Without an href it renders a plain Box with idle styling. With an href it renders a ghost Button as a link, with aria-current set to page when active and either the active class or the idle plus hover classes. Depth over zero adds left margin for indentation. The leaf logic is reached by early returns: the first return handles categories, and the rest handle leaves.

```mermaid
stateDiagram-v2
[*] --> Collapsed
[*] --> Expanded : contains active item
Collapsed --> Expanded : click header
Expanded --> Collapsed : click header
```

## The sidebar component
Lines: 127-149
DocSidebar is an arrow function that maps the top level items to DocSidebarCategory elements at depth zero. The root Box has role navigation and a translated aria-label, followed by the spread of domPassthrough, so a caller can override it. displayName is set only on DocSidebar, since the inner component is private.

## How the rest of the crate uses it
Lines: 149-149
Docs layouts place DocSidebar on the left and feed it a nav tree with the active flags already set, since this file keeps no knowledge of the current route. The shared class constants and the atoms are defined elsewhere.
