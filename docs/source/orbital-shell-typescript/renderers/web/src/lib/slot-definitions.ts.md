## What this file is for
Lines: 1-11
This file defines the UI slots a trait can render into and how each is shown. Its header says a slot is either inline, rendered in the component tree, or portal, rendered to document.body through a React portal. It imports the types UISlot, SlotDefinition and SlotType from the renderer's types module, which are defined elsewhere.

## SLOT_DEFINITIONS
Lines: 13-109
SLOT_DEFINITIONS is a constant object. Its type is the intersection of a Partial Record keyed by UISlot and a Record that requires eleven named slots: main, sidebar, dock, modal, drawer, overlay, center, toast, hud-top, hud-bottom and floating. An intersection type combines both constraints, so every UISlot key is allowed but those eleven must be present. Main and sidebar are inline. The others are portal slots targeting body, each with a z-index: dock 850, drawer 900, modal and center 1000, overlay 1100, toast 1200, the two game HUD slots 500 and floating 800. The toast also carries notification set to true.

```mermaid
flowchart LR
A[SLOT_DEFINITIONS] --> B[inline slots]
A --> C[portal slots]
A --> D[toast notification]
```

## Lookup helpers
Lines: 111-135
getSlotDefinition returns the definition or undefined. isPortalSlot reads the type with optional chaining on a string cast to UISlot. isNotificationSlot is true only when the definition's notification flag is exactly true. The doc comment explains why: an embedded trait's render in a notification slot escapes its host frame, while any other slot's render of an embedded trait is frame content.

## paintsInTraitFrame and slot lists
Lines: 137-164
paintsInTraitFrame returns true when the trait is embedded and the slot is not a notification slot, so embedded traits paint inline renders into their own frame while portal slots like modal render in the slot itself. The comment says every painter routes through this function. getSlotsByType is a private helper that filters the entries by type and maps the names back, using a cast to UISlot. getInlineSlots uses it for the inline type. ALL_SLOTS lists the keys of the table as UISlot values.

```mermaid
flowchart LR
A[isNotificationSlot] --> B[paintsInTraitFrame]
C[traitEmbedded] --> B
B --> D[trait frame or slot]
```

## How the crate uses it
Lines: 163-164
The slot renderer and the painters elsewhere in the renderer call these functions. The slot names are the ones traits write in their render-ui effects, and the renderer decides placement from this table alone.
