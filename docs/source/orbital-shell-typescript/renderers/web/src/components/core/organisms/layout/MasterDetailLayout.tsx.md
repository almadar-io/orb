## What this file is for
Lines: 1-35

MasterDetailLayout is the classic list on the left and detail on the right layout. The header says it uses the wireframe theme styling. It is one of the layout organisms.

The imports include the A11yProps type from the core package, the cn helper, domPassthrough, Typography, Box, the translation hook and the sibling SplitPane. SplitPane is imported but not used in this file's body, so the import is dead code at this version.

MasterDetailLayoutProps extends the aria attributes with the usual Omit and A11yProps pattern. It takes the master and detail nodes as required React nodes, an optional emptyDetail node, a hasSelection flag, a masterWidth as a CSS length string, and class names for the root and each pane.

## Default empty detail
Lines: 37-52

DefaultEmptyDetail is a small component that shows a dashed box with a translated prompt to select an item. It is used when the caller gives no emptyDetail. Its own call to the translation hook makes it a component, not a plain constant, since hooks only work inside components.

## The layout
Lines: 54-101

MasterDetailLayout is a function component with defaults of no selection and a master width of 350px. The comment in the body explains the design. Below a medium container width, a two-column split leaves no room, and a fixed master column left the detail a sliver that made opening a record look like a dead click. So small screens use a two-screen flow: the list, or the open record at full width, and the record's close action returns to the list.

The root Box has the container class, which makes it a container query context, so the breakpoints apply to the width of this element and not to the window. Inside, a Box becomes a grid from the medium container size up, with its column template read from a CSS variable. The variable is set in an inline style as the string master width followed by 1fr, and a cast to React.CSSProperties is needed because the type does not know custom property names.

The master pane hides on small containers when there is a selection, and the detail pane hides when there is none. The detail pane shows the detail node when selected, and otherwise the emptyDetail or the default, chosen with the or operator. displayName is set and the component is also the default export.

```mermaid
stateDiagram-v2
[*] --> list
list --> record : hasSelection true
record --> list : hasSelection false
```

How the crate uses it: the layout index re-exports it, and the component registry maps the master-detail pattern to it. UISlotRenderer lists master and detail among the node slots it converts into elements before passing them here.
