## What this file is for
Lines: 1-62
ConfirmDialog is a molecule that asks the user to confirm a destructive or important action. The header says it composes the Modal molecule with Button atoms and follows the wireframe theme. The imports are the A11yProps type, React, three icons from lucide-react (AlertTriangle, Trash2 and Check), Modal with its ModalSize type from the sibling file, atoms, useTranslate and UiError.

ConfirmDialogVariant is a union of danger, warning, info and default. ConfirmDialogProps extends A11yProps. isOpen defaults to true when the slot wrapper renders the dialog, onClose and onConfirm are injected by the slot wrapper, and onExited fires after the exit animation, tagged @notification. The message can be a string or a React node, and several props have alias names for schema compatibility: description for message, confirmLabel for confirmText and cancelLabel for cancelText. Further props are variant, size, isLoading, error and className.

```mermaid
classDiagram
ConfirmDialogProps --|> A11yProps
ConfirmDialogProps --> ConfirmDialogVariant : variant
ConfirmDialogProps --> ModalSize : size
ConfirmDialog --> ConfirmDialogProps
```

## Variant configuration
Lines: 64-89
variantConfig is an object keyed by variant. Each entry has an icon component, a background class, an icon colour class and a confirmVariant for the confirm Button. The values like "danger" as const use a const assertion, which narrows a string to its literal type, so they match the Button variant union without a wider string type. Danger uses a trash icon, warning a triangle, and info and default a check. Storing styles in a table avoids a chain of if statements.

## Resolving the aliases
Lines: 91-123
ConfirmDialog is an arrow function with defaults: isOpen true, no-op functions for onClose and onConfirm, variant danger and size sm. The no-op defaults mean the component can render without handlers. It looks up the config and the translate function.

The aliases resolve through the nullish operator in order: message, then description, then an empty string; confirmText, then confirmLabel, then a translated default; and the same for cancel. handleConfirm only calls onConfirm.

## The rendered dialog
Lines: 125-190
The Modal gets the open flag, the exit callback, close handler, size and no close button. closeOnOverlayClick and closeOnEscape are both set to the negation of isLoading, so the user cannot dismiss the dialog while the action is in flight. The footer is an HStack with a secondary Cancel Button, disabled while loading, and a confirm Button that uses the variant from the config and an isLoading flag. Its label becomes a translated loading text while loading.

The body is an HStack with an icon box coloured by the variant and a content column. The content shows the title as a heading, then the message: a string goes into a muted Typography and a React node renders as it is. If an error exists, its message appears in an alert-role Typography so assistive technology announces it.

```mermaid
stateDiagram-v2
[*] --> Open
Open --> Loading : confirm clicked
Loading --> Open : error shown
Loading --> [*] : action done
Open --> [*] : cancel
```

## How the rest of the crate uses it
Lines: 188-190
displayName is set and the component is exported by name and as default. A slot wrapper elsewhere injects isOpen, onClose and onConfirm and wires them to events. Modal is defined in the sibling file.
