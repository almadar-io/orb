## What this file is for
Lines: 1-43
ButtonGroup.tsx defines the ButtonGroup molecule, a row or column of Button atoms with connected styling. The header says it supports two usages: children, and the form-actions pattern with a primary and secondary button config. The imports are cn, Button and domPassthrough from the core barrel, createLogger from @almadar/logger, the FilterDefinition type from the sibling FilterGroup file, and EventKey and A11yProps from core. A module-level logger named almadar:ui:button-group is created.

ButtonGroupVariant is a union of default, segmented and toggle. ActionClusterLook is a union of five treatments, from right-aligned-buttons to command-palette-trigger, which the comment calls Layer 2 and orthogonal to the semantic variant. ActionButton describes one configured button: a label, an actionType, an event of type EventKey, a navigatesTo href and a variant string that is a plain string for schema compatibility.

```mermaid
classDiagram
ButtonGroupProps --|> A11yProps
ButtonGroupProps --> ActionButton : primary and secondary
ButtonGroupProps --> FilterDefinition : filters
ButtonGroupProps --> ActionClusterLook : look
```

## The props
Lines: 44-94
ButtonGroupProps extends A11yProps. children may hold buttons, or the caller uses primary and secondary. The comments say these accept Readonly values and readonly arrays so that generated const objects fit: the type readonly Readonly<ActionButton>[] makes both the array and its elements read-only, which accepts arrays declared with as const. The remaining props are variant, orientation, className, an entity string for the filter-group pattern, filters and look.

## The look table
Lines: 96-108
lookStyles is a Record<ActionClusterLook, string> mapping each look to Tailwind classes. The comment explains that these are deltas on the inline-flex baseline. The floating-bar look fixes the group to the bottom of the screen with a shadow. The dropdown-menu and command-palette-trigger looks hide every button after the first by a child selector class, so the cluster collapses to one trigger, and the comment says the menu body is the consumer's job.

## Rendering helpers
Lines: 110-194
ButtonGroup destructures its props. entity is renamed to _entity with a leading underscore to mark it as intentionally unused, and defaults are set for variant, orientation and look. Two local objects hold class strings for each variant and orientation. The segmented variant removes inner rounding and borders by child selectors so adjacent buttons visually join.

renderFormActions builds a React.ReactNode array. Secondary buttons come first, so they sit on the left, then the primary. Each Button gets htmlType submit when the actionType is submit, a variant with a fallback of ghost or primary, an action from the event, and an href from navigatesTo. The cast to the local ButtonVariant union is needed because the config variant is a plain string. The primary submit button also gets a data-testid of form-submit.

renderFilters returns null when there are no filters, and otherwise maps each filter to a ghost Button whose click handler only writes a debug log, with a comment saying state wiring would come later.

## The rendered group
Lines: 196-213
The component returns a div with role group, forwarding safe DOM props and merging the classes for the variant, orientation and look. The children are chosen by a chain of the OR operator: children, else filters, else form actions. The OR chain relies on JavaScript truthiness, so null from renderFilters falls through to renderFormActions. displayName is set at the end.

```mermaid
flowchart LR
A[children] --> D[Group div]
B[renderFilters] --> D
C[renderFormActions] --> D
```

## How the rest of the crate uses it
Lines: 213-213
Form patterns and the filter-group pattern mount ButtonGroup, and the pattern registry maps the schema props like primary and secondary onto it. Button, FilterDefinition and the logger are defined elsewhere.
