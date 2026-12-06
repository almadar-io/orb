## What this file is for
Lines: 1-27
This file defines ModuleCardRenderer, a card that summarizes one orbital module: its entity, fields, traits, event links and pages. It is a molecule in the Android shell, used for architecture views. The signature is the usual props, modifier and onEvent, and the OptIn annotation covers the experimental FlowRow.

The function reads a data object with props.jsonObject, which may be null, and extracts persistence, fields, traits, pages and externalLinks. Each list uses the safe call operator and the Elvis operator, so a missing data object simply yields an empty list. mapNotNull with a safe cast keeps only JSON objects.

```mermaid
flowchart LR
A[data] --> B[fields]
A --> C[traits]
A --> D[pages]
A --> E[externalLinks]
```

## Header and entity
Lines: 28-45
An AlmadarPanel limited to a maximum width holds everything. The first child is the orbital name in bold, then a divider. A Column shows a Row with an icon chosen by a when over the persistence kind, database, refresh, circle-dot or box, then the entity name and a badge with the persistence value. Below that, a FlowRow lists each field as name and type in monospaced muted text.

## Traits and pages
Lines: 46-75
For each trait the card draws a divider and a Column with the trait name. It filters the links to those with a matching traitName and shows each event in monospace, with an arrow pointing in for incoming links and out for outgoing ones, colored with the info color. The ASCII arrow characters make the event direction visible without extra drawing code.

If there are pages, a final divider and a FlowRow list each route next to a file icon.

```mermaid
flowchart LR
A[trait] --> B[links filter]
B --> C[event arrows]
```

The renderer registry of the shell maps the module card pattern to this function.
