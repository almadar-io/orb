## What this file is for
Lines: 1-52

ToastSlot is the toast counterpart of ModalSlot. It takes whatever a trait rendered into the toast slot and shows it as a Toast in a screen corner, then sends events when the toast is dismissed. The header lists its jobs: show when content is present, dispatch DISMISS, and fix its position.

The imports include the Toast molecule and ToastVariant type, ThemedPortal and SlotContainedContext from lib, the event bus and translation hooks, and the optional schema context hook. ToastElementProps is a private interface for the props read off a child element. ToastSlotProps lists children, variant, title, a duration in ms where 0 means no auto-dismiss, className, loading and error state, an entity name and sourceTrait.

## Reading props from children
Lines: 54-76

extractToastProps accepts any React node and returns an object with optional message, variant and title. If the node is not an element and is a string, the string becomes the message. For a valid element it casts the props to ToastElementProps and keeps message and title only if they are strings, using typeof checks. The variant is only cast, with no runtime check.

## The component
Lines: 78-141

ToastSlot destructures its props with a default duration of 5000 ms and keeps the rest. It uses useContext on SlotContainedContext to learn whether it is inside a contained slot, and useEntitySchemaOptional for the schema.

The variant is the override, else the extracted one, else info, chained with the or operator. The title and message are worked out the same way.

handleDismiss builds the same qualified event prefix as ModalSlot: if the source trait is known to the schema context, UI:orbital.trait., otherwise UI:. It emits DISMISS and CLOSE with that prefix.

With no children the component returns null. If the child is a React element and no message was extracted, it counts as custom content and is rendered as it is. Otherwise a Toast is rendered with variant, title, a message that falls back to a translated default, the duration, and onDismiss.

The positioning depends on the context: a contained slot uses absolute positioning and otherwise fixed, both at the bottom right with z-50. The result is returned bare when contained, and wrapped in ThemedPortal otherwise, so the toast is attached to the document root with the current theme applied. displayName is set at the end.

```mermaid
flowchart LR
A[children] --> B[extractToastProps]
B --> C[ToastSlot]
D[SlotContainedContext] --> C
C --> E[Toast]
C --> F[ThemedPortal]
```

How the crate uses it: the slot renderer shows this component for the toast slot, and its qualified DISMISS event goes to the trait that rendered it.
