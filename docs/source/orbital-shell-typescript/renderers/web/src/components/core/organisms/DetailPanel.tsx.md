## What this file is for
Lines: 1-64
DetailPanel is the generic read only view of one record in the web renderer. The header says the runtime provides the data through the entity prop, and that the props extend DisplayStateProps from a sibling types file. It composes many atoms and molecules: Badge, Typography, Avatar, Button, Menu, SimpleGrid, Skeleton and the state molecules.

The import list is long and shows how this organism sits on top of many helpers: formatting from the core barrel, display field helpers from a lib folder, hooks for row actions, navigation stack, pending actions and content surfaces, and a DetailLookLayout from a detail-looks folder. react-markdown is loaded with React.lazy, a function that defers loading a component until it first renders, so it costs nothing for panels without markdown. formatPlain formats a value, and turns a Date into a date string when no format is given.

## Field metadata and rich values
Lines: 66-323
TypedFieldDef, DetailRelationMeta and FieldMeta are interfaces for schema information the runtime injects: a field type, a closed list of allowed values, a relation target with its cardinality, and options for turning ids into names.

renderRichFieldValue renders one value by the field's declared type. The comment stresses that it uses the schema type and not regex guesses. A declared format wins over the type. A switch on the type handles image, url, markdown and richtext, code, html, date, datetime and timestamp, money, relation, file, boolean, array, email and phone. Markdown is wrapped in Suspense, which shows a fallback until the lazy component loads. Dates use toLocaleDateString and money uses Intl.NumberFormat, both with the locale. A relation goes through relationDisplayLabels, so it never shows an object or a raw id when a label is known. A file value is shown as a download chip. The default case shows a Badge when the field has a closed vocabulary containing the value, and plain formatting otherwise.

```mermaid
flowchart LR
A[value and field] --> B{format declared}
B -->|yes| C[formatValue]
B -->|no| D[switch on type]
D --> E[image link markdown]
D --> F[date money relation file]
D --> G[default badge or plain]
```

## Public types and field resolution
Lines: 325-419
DetailField, DetailSection and DetailPanelAction describe what the panel shows and the buttons it offers. An action has a label, an icon, a callback, an event typed EventKey, a navigation URL, a variant, a when condition and a payload function. The comment on event explains the EventKey type: a pattern parser tags such an array prop as an event list, which lets an authored event rename reach these literals.

FieldDef is a union of three shapes: a plain string, a declared display field with schema metadata, and a legacy key and header spelling. ResolvedField is the normalized form. resolveFields loops over the input, normalizes each with normalizeDisplayField, and merges in the extra schema keys. FieldSlot is a union of six names, and slotOf maps a field to a slot by its variant or format: badge, progress, body, date, metric or other. DetailPanelStatus and LineItemColumn follow. LineItemColumn uses Omit on TableViewColumn and replaces key and field with RowFieldName types for the line item rows.

## Props
Lines: 419-519
DetailPanelProps extends DisplayStateProps and A11yProps. A doc tag marks its fields contract as display. The props include the entity record, title, an optional title commit callback for in place editing, a subtitle, status, avatar, declared sections, actions with maxInlineActions, a back action, a close event, a footer, a slide over flag, and a surface mode. They also hold the field lists and a look prop that picks a page variant: panel, profile, showcase, workflow, map, ledger, conversation or workspace. Many look specific props, such as stage fields, line items and threads, apply only to one look.

## Component setup and field helpers
Lines: 521-607
The component destructures dozens of props with defaults, and gathers leftovers as a11yRest. It then calls many hooks: content surface, event bus, navigation stack, row actions, translation and format context. A context says whether the panel sits in a contained preview. A title draft state is null when not editing.

isFieldDefArray is a type guard that looks at the first array item to tell a field definition list from a list of ready made DetailField objects. The resolved fields come from resolveFields or from the field name aliases. A Map from name to field gives fieldFor and labelFor lookups. metaFor builds the FieldMeta for a field from its schema keys and the relations data, and richValue calls renderRichFieldValue with it.

## Actions and record data
Lines: 609-664
handleActionClick is a useCallback. For an action with a navigation URL it replaces template variables of the form double braces with the record's values, using a regular expression and a replace callback, and goes to the URL through the navigation stack. For an event it emits UI plus the event with the row payload and an optional pending key, and it also calls a callback when given.

The record is the entity, or the first item if an array arrives, or the initial data. Declared sections are copied into a new array. Sections with string field names are resolved against the record with getNestedValue, a lookup that supports dotted paths, and turned into label and value pairs.

## Building sections from the schema
Lines: 666-733
When no sections are declared and a record exists, the panel builds them. It finds a title field with titleFieldOf and derives the title from it when no title prop is given. For a workspace look, fields claimed by a tab are removed. slotted filters the resolved fields by slot. toDetailFields keeps only fields with a value and renders each through richValue.

A comment explains a design decision: badge fields are withheld from the grid because they already show beside the title, where repeating them showed the same value twice on many pages. Other fields become an Overview section, date fields a Timeline section, number and progress fields the key figures strip, and body fields the prose block. An effect pushes the record's title into the navigation stack's current crumb, but only from the main routed slot and never from a slide over.

```mermaid
flowchart LR
A[resolved fields] --> B[slotOf]
B --> C[sections]
B --> D[key figures]
B --> E[prose]
B --> F[badges]
```

## Early returns and header pieces
Lines: 735-866
Early returns come next. While loading it shows a Skeleton with the chosen spec. On error it shows an ErrorState with a retry event. With fields but no record it shows an EmptyState for not found. renderedSections resolves remaining string fields and drops empty sections, and headings show only when there is more than one section.

shownActions comes from the row actions hook, which filters by each action's when condition. The close action is the one whose event equals closeEvent, and a routed page that names none gets no close button. statusBadges renders badge fields and the status prop. commitTitle handles in place editing: it trims the draft, closes the editor, ignores a blank or unchanged title, and calls onTitleCommit with the record id. titleNode is the editing Input, an editable heading with button role and key handling, or a plain heading, chosen by a nested conditional.

## Avatar, totals and header layout
Lines: 868-1015
avatarNode uses the avatar prop or, for a profile look or an avatar field, an Avatar with the image or the title's initials. totalsNode renders the declared total fields as right aligned rows, with the last row larger. renderFields draws a labelled grid for given names. headerNode lays identity on the left: an optional back button, the avatar, the title with status badges and the subtitle. Actions sit on the right. The first maxInlineActions are buttons, and the rest go into a Menu. A comment explains that the menu items use only onClick, because passing an event too would make the Menu emit a second payload-less copy. The close action is the X button. figuresNode renders key figures with a ProgressBar for progress fields.

## Remaining pieces, layout and slide over
Lines: 1016-1137
sectionsNode, proseNode and footerNode render the remaining blocks. content wraps them all in a DetailLookLayout, passing the look, the record, region props for each look, and a pieces object of ready made nodes. The layout component, defined elsewhere, decides how to arrange them.

Without slideOver the panel returns a Box containing a card with the content surface. With slideOver it renders a scrim and a dialog Box with aria-modal, a label from the aria props or the title, and a dismiss that fires only the declared close action. A comment explains why it is portaled into a theme synced root: a fixed position box would be laid out against an ancestor that contains layout and appear off screen. Contained previews render inline instead. The component gets a displayName. The page renderer elsewhere in the shell mounts it for detail slots.
