## What this file is for
Lines: 1-38

ModalSlot wraps whatever a trait rendered into the modal slot in a real Modal component. The header comment says it is used by trait-driven pages for modal UI that comes from render_ui effects. It opens automatically when content is present, sends close and cancel events when dismissed, and pulls a title out of the content when it can.

The imports bring in the Modal molecule, the event bus hook, an optional entity-schema context hook, and RenderSlotProvider. ModalSlotProps lists children, a title override, a size from a literal union, className, isLoading, error, entity and sourceTrait. The last one is the name of the trait whose render_ui produced the modal, and it is what lets the close event be addressed to that trait.

```mermaid
flowchart LR
A[ModalSlotProps] --> B[ModalSlot]
C[extractTitle] --> B
B --> D[Modal]
B --> E[RenderSlotProvider]
```

## Title extraction
Lines: 40-52

extractTitle takes React children and returns a string or undefined. It checks that the children are a single valid element with React.isValidElement, then reads the element's props. The props are cast to a small object type with an optional title. If the title is a string it is returned. This is a narrow guard using typeof, which proves the type at runtime before the value is used.

## The component and its close handler
Lines: 54-100

ModalSlot is a function component. It gets the event bus and calls useEntitySchemaOptional, the variant of the schema hook that returns null instead of throwing when no provider exists. isOpen is simply Boolean(children), so the modal is open exactly when the slot has content. The title is the override or the extracted one.

handleClose builds an event prefix. If a sourceTrait and a schema context both exist, it looks the trait up in orbitalsByTrait, a map from trait name to orbital name, and builds a qualified prefix of the form UI:orbital.trait. Otherwise the prefix is plain UI:. It then emits both CLOSE and CANCEL with that prefix. Emitting both lets a trait handle either as its leaving transition.

When there is no content the component returns null, so nothing is rendered. Otherwise it returns the Modal, passing the close handler, and wraps the children in RenderSlotProvider with the slot name modal, so nested components know which slot they are being rendered in. displayName is set on the last line.

How the crate uses it: the slot renderer for UI slots, defined elsewhere in this folder, hands the modal slot's content to this component. Because the events are qualified with orbital and trait names, closing a modal reaches the trait that opened it and not every trait that listens to CLOSE.
