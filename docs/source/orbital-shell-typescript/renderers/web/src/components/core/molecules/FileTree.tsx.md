## What this file is for
Lines: 1-132

FileTree is a React molecule in the web renderer of the TypeScript shell. It draws a navigable tree with expandable folders, file icons and selection. The header says it was first made for browsing an agent's workspace, but the props show it also serves as a sidebar navigation tree, built from a flat list.

The file has two data shapes. FileTreeNode is a nested shape with a name, path, a type of file or dir, optional children, a note, an expandable flag for lazy loading, a size and a language. FileTreeItem is a flat row with an id, a label, an optional parentId and an icon. FileTreeProps accepts either one: tree for nested data, or items for flat data, and items wins when both are given.

Most callbacks are documented as presence gated, tagged offByDefault: binding onNodeSelect turns on click to select, onNodeToggle hands folding to the caller, onNodeAction shows a hover button, and onNodeReorder turns on dragging. The props type extends the intersection of React.AriaAttributes without the keys A11yProps already owns, using Omit with keyof. The function fileIcon splits a name on the dot, lower cases the last part with optional chaining, and uses a switch to pick an icon name.

## Keyboard model and the root
Lines: 133-231

The comment names the WAI-ARIA tree pattern: roving tabindex plus arrow keys. TreeNavValue holds the active key and a setter, and TreeNavContext is created with createContext and a default value. A context lets every row, however deep, read the one shared active key without passing it down as a prop.

treeRowKeyDown handles a key press on a row. It ignores events that bubbled from children, finds the nearest element with role tree, and collects every treeitem inside it into an array, then switches on the key. Enter and Space click the row, the arrows and Home and End move focus through the list, Right opens a closed node or enters an open one, and Left closes an open node or jumps to the nearest row with a lower level, found by slicing, reversing and using find. levelOf reads the aria-level attribute as a number.

TreeRoot is a function component that keeps the active key in state and provides it through the context. A useEffect with no dependency list resets the key if no focusable row remains. The context value is memoized with useMemo, so consumers only re-render when it actually changes. The Box it returns has the tree role.

```mermaid
flowchart LR
A[Key press] --> B[treeRowKeyDown]
B --> C[Move focus]
B --> D[Toggle node]
C --> E[TreeNavContext]
```

## The nested tree row
Lines: 232-381

TreeNodeItem renders one FileTreeNode and calls itself for each child, which is recursion in React: a component rendering the same component for children. Each row knows its depth and uses it for indentation and for aria-level.

A directory starts expanded when it is shallow or the parent asked for it. A file with children, such as a generated sibling nested beneath its source, counts as having derived content. A ref named askedRef remembers that the lazy load callback was already called, so onNodeExpand fires once per node. A useEffect opens the node when its path appears in expandedPaths. toggleDerived and handleClick are wrapped in useCallback.

The row Box has the treeitem role, a tabIndex of zero only for the active row, and aria attributes for level, selection and expansion. The row shows a chevron for folders, a pressable chevron for files with derived content, or a spacer, then an icon, the name, an optional note, and a size shown in bytes or kilobytes. Expanded children are rendered inside a group role.

## The flat tree row
Lines: 382-598

FlatTreeNodeItem is the recursive row for flat mode. siblingsOf finds the list a row belongs to, which is the parent's child list or the roots when the parent is missing.

The row decides whether it has children from a Map of children keyed by parent id, and whether it is expanded from a callback prop. A useEffect scrolls the selected row into view. handleClick either folds, selects, or both, depending on whether the caller owns folding. The chevron handler stops propagation so that folding does not select.

Dragging uses two hooks defined elsewhere, useDraggable and useDropZone. handleRowDrop turns a drop position into a move. It measures the row rectangle and splits it into thirds: the top third drops before the row, the bottom third drops after, and the middle drops inside as a child. It calls onNodeReorder with the dragged id, the new parent id or null, and the index.

The row also has an optional hover action button that is hidden until hover or focus within, using Tailwind group classes.

```mermaid
stateDiagram-v2
Dragging --> Before : top third
Dragging --> Inside : middle third
Dragging --> After : bottom third
Before --> Reordered : onNodeReorder
Inside --> Reordered : onNodeReorder
After --> Reordered : onNodeReorder
```

## Flat tree state and nesting
Lines: 599-712

ancestorsOf walks the parent links of an id and collects them in a Set, stopping at a missing link or a repeat, so a cycle in the data cannot loop forever.

FlatFileTree keeps fold overrides in a Map in state. The default open rule is: roots open, deeper nodes closed, and the ancestors of the selection and the listed paths open. isExpanded gives the caller full control when onNodeToggle is bound, and otherwise uses the override or the default. A useEffect clears manual collapses on nodes a new selection or list newly opens, so the place the user is looking always wins over an old collapse. The reveal key uses a null character as a separator.

After an early return for an empty list, the code nests the flat rows: it groups them by parent id into a Map, and a row whose parent is missing becomes a root instead of disappearing. The result is rendered as roots inside TreeRoot.

## The FileTree entry point
Lines: 713-778

FileTree is the exported component. When items is given it returns FlatFileTree with the flat props. Otherwise it returns nothing if the tree is empty, with a comment explaining that an empty block would be a dead panel under a heading, and else it renders a TreeRoot of TreeNodeItem rows with the first level expanded.

The renderer exposes this to programs as a tree pattern. How the pattern passes its callbacks, and how drag payloads of the tree-node kind are handled, is defined in the hooks and the pattern layer elsewhere in the crate.
