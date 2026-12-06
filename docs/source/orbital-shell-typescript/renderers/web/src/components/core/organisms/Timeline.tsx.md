## What this file is for
Lines: 1-41

Timeline is an organism that shows chronological events as a vertical list with a dot and connecting line for each item. The header states the organism contract: entity binding, events through the event bus, loading and error props, and a className.

The imports include a useItemMoves hook from lib, a Skeleton molecule, entityRows from lib, state molecules, and core UI primitives. A long comment above the entity type import explains a design choice: the items channel can hold React components (icons), while entity data comes from core types and is turned into icon-less items at render time.

## Types
Lines: 42-114

TimelineItemStatus is a union of four string literals. TimelineLook is a union of four layouts and is described as a second layer of visual treatment, separate from status.

TimelineItem has an id, title, optional description, date, status, an icon of type IconInput and tags as a readonly string array. TimelineAction describes an item action with a label and an optional event key.

TimelineProps extends the aria attributes. It supports an entity (one row or many), items, a skeleton spec, and a set of field-name props (titleField, descriptionField, dateField, statusField) that name which entity fields fill which slot. Each slot gets its own prop instead of a guessed field name, which fits the repo's rule of no heuristics.

## Style tables
Lines: 116-152

lookStyles is a Record from TimelineLook to a Tailwind class string. The comment says each non-default look is a delta on the vertical-spacious baseline and that swimlane is for now horizontal with a bigger gap.

STATUS_STYLES is a Record from status to an object holding a dot color class, a line color class and a LucideIcon. Using Record over the union type makes the compiler demand an entry for every status.

```mermaid
flowchart LR
A[TimelineLook] --> B[lookStyles]
C[TimelineItemStatus] --> D[STATUS_STYLES]
B --> E[Timeline]
D --> E
```

## Normalizing data and early states
Lines: 154-224

The component destructures its props with defaults, including a list skeleton and the vertical-spacious look. entityRows turns the entity prop into an array. In a useMemo, explicit items win; otherwise each record is mapped to a TimelineItem using the field-name props, with String conversions and a status that falls back to pending. The status is asserted to the union type with as, since a record value has no static type.

useItemMoves is called to get a handle that animates items sliding down when a new one is added on top. Three guards return early: a Skeleton while loading, an ErrorState on error, and an EmptyState with translated text when no items exist.

## Rendering items
Lines: 226-322

The main output is a surface-wrapped Box with an optional title and a VStack carrying the look classes and a data attribute for item moves. For each item it picks a style by status, with a fallback to pending, picks the icon (item icon or status icon), and notes whether this is the last item so the connecting line is skipped for it.

Each row has a left track with the icon and a thin line, and a right column with the title, a date formatted by formatValue as a date, the description, tag badges and the item actions. For each action it builds a bus payload: it destructures the item to drop the icon, which cannot go through the bus, and copies tags into a mutable array. The Button then carries action and actionPayload with a row. The file ends by setting displayName.

How the crate uses it: it is registered as a display organism, and programs reach it through the pattern registry with entity data and field names.
