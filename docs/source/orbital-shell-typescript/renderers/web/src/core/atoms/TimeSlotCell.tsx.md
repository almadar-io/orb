## What this file is for
Lines: 1-32
TimeSlotCell is a calendar atom: a clickable container for one time slot that can hold event content as children. It is the sibling of DayCell, which draws the day header. It imports Box, cn, pressableProps, domPassthrough and useCallback.

TimeSlotCellProps extends A11yProps. It has a required time string, an onClick that receives the time, className, children, isOccupied, four pointer handlers typed with React.PointerEventHandler of an HTMLDivElement, and a data-testid. A property name with a hyphen needs quotes, and the interface shows that. The notification doc tag marks the pointer leave handler as a signal only.

## The component
Lines: 34-74
TimeSlotCell is a plain function that returns React.JSX.Element. It destructures the pointer handlers and renames the quoted data-testid key to testId. handleClick is a memoized callback that calls onClick with the time, using optional call syntax. press is computed by pressableProps, defined elsewhere, which returns click and keyboard props only when a handler is passed.

The Box has a minimum height, a hover background, and a faint background when occupied. The class list uses the and operator inside cn. The press props, the filtered rest props and the pointer handlers are applied. The aria-label is the caller value, or the time text when clickable, using nullish coalescing and a ternary. Children go inside.

```mermaid
flowchart LR
A[time and onClick] --> B[handleClick]
B --> C[pressableProps]
C --> D[Box]
E[pointer handlers] --> D
```

Calendar molecules elsewhere in the crate lay out columns of these cells under DayCell headers, and the pointer handlers allow drag selection.
