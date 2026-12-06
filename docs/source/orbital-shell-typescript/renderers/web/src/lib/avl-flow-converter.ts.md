## What this file is for
Lines: 1-19
This file converts an OrbitalSchema into React Flow nodes and edges for the unified AVL canvas. The header says it reuses the AVL schema parser, which is in a sibling module. It imports React Flow's Node and Edge types, a few types from core, and three parse functions plus several data types from avl-schema-parser. Their code is defined elsewhere.

## Data types
Lines: 21-43
AvlNodeData extends JsonObject, a core type for objects holding only JSON values, and carries the orbital name, entity name, persistence, fields, traits, pages, trait details keyed by name and external links. Extending JsonObject keeps the data serializable. AvlEdgeKind is a union of eventWire and page. AvlEdgeData carries an edge kind string, an event name or null, and the from and to traits, each of which may be null.

## The layout constant
Lines: 49-50
NODE_SPACING is 350 in React Flow coordinates, the distance between orbital nodes in the grid.

## The converter
Lines: 56-123
schemaToFlowGraph takes a schema and returns an object of two arrays. It first parses the application level, which lists orbitals and cross-links. It chooses a grid with columns equal to the ceiling of the square root of the orbital count, so the grid is near square.

For each orbital it parses the orbital detail and skips the orbital if the parser returns nothing, using continue. It then parses each of the orbital's traits into a record, keeping those that parse. The column is the index modulo the column count and the row is the integer division. A node is pushed with the orbital's name as id, the type orbital, the grid position and a data object that gathers the entity fields, traits, pages, trait details and external links. The comment says the trait details are parsed ahead of time for responsive zoom, so a diagram can show more detail as the user zooms in without parsing again.

Edges come from the application's cross-links. Each link becomes an edge of type eventWire from the emitter orbital to the listener orbital, with an id built from both names and the event, and data holding the event and the traits, with the nullish operator turning undefined into null.

```mermaid
flowchart LR
A[OrbitalSchema] --> B[parseApplicationLevel]
B --> C[parseOrbitalLevel]
B --> D[crossLinks]
C --> E[nodes]
D --> F[edges]
```

## How the crate uses it
Lines: 123-123
The unified AVL canvas calls schemaToFlowGraph to get its nodes and edges. How React Flow draws them, and what the page edge kind is used for, are defined elsewhere; in this file only the eventWire kind is created.
