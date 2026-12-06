## What this file is for
Lines: 1-44

TabbedContainer is a layout organism for tabbed content with a shared header. The header says it wraps the Tabs molecule with layout-specific styling, so it is a thin adapter and does not draw tabs itself.

The imports are Tabs and its TabItem type from the molecules folder, the A11yProps type, cn and domPassthrough. TabDefinition describes one tab: an id, a label, optional content, an optional sectionId meant as an alternative to content, an optional badge that is a string or number, and a disabled flag. TabbedContainerProps extends the aria attributes and takes the tabs array, a default tab, a controlled activeTab, an onTabChange callback, a position of top or left, and a class name.

## The component
Lines: 46-82

TabbedContainer destructures its props, renaming activeTab to controlledActiveTab, and gives position a default of top. It builds the items array of type TabItem[] by mapping each tab definition to a TabItem. The tabs value is read with the nullish coalescing operator, falling back to an empty array if it is missing, even though the prop type says it is required, which guards against bad input from generated programs. Content that is undefined becomes null.

The sectionId field of TabDefinition is declared and documented but this file does not read it, so a tab that supplies only a section id gets no content here. Whether another layer resolves it is not shown in this file.

The component returns the Tabs molecule with the domPassthrough attributes spread first, then the items, the default and controlled active tab, the change callback and the orientation, which is vertical for a left position and horizontal otherwise. The class name h-full is combined with any given one. displayName is set and the component is the default export too.

```mermaid
flowchart LR
A[TabDefinition list] --> B[TabItem list]
B --> C[Tabs molecule]
D[position] --> C
```

How the crate uses it: the layout index re-exports it with its props and TabDefinition types, and the component registry maps the tabbed container pattern name to it.
