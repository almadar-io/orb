## What this file is for
Lines: 1-16
This file defines AvlPersistence, the SVG atom that draws a sample of an entity's persistence style in the Almadar Visual Language: a short line whose stroke shows whether the data is persistent or runtime only. It belongs to the data primitives tier. After the use client directive it imports React, AvlBaseProps and the EntityPersistence type from core.

AvlPersistenceProps extends the base with a required kind of type EntityPersistence, a size and a label. PERSISTENCE_STROKE is a Record from EntityPersistence to a small object with an optional dash pattern and a stroke width. Persistent data gets a solid heavy line and runtime data a dashed one. This is the same table the entity atom declares for its own border, so the file holds a second copy of it.

## The component
Lines: 17-31
AvlPersistence destructures its props with defaults, including a size of 20. It computes half the size and looks up the stroke style by the kind. Since the table is keyed by the full union, the lookup cannot miss.

## What it draws
Lines: 32-65
The output is a group with a horizontal line centered on the point, using the looked-up width and dash pattern and round line caps. The comment calls it a decorative line sample showing the persistence style. An optional label is drawn as small centered text 14 units below at 70 percent opacity. The displayName line ends the file.

```mermaid
flowchart LR
A[kind] --> B[PERSISTENCE_STROKE]
B --> C[Line stroke style]
D[label] --> E[Text below]
```

## How the crate uses it
Lines: 65-65
The atoms index re-exports it and the AVL entry exports it. Legends and entity drawings use it to explain the two line styles. The EntityPersistence type is defined in core.
