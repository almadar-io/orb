## What this file is for
Lines: 1-36

This file renders a confirm dialog on Android as an inline panel: an icon, a title, a message and two buttons. It is a molecule renderer in the Compose shell, with props as JSON, a Modifier and an onEvent callback. It does not open a platform dialog; the host decides whether it shows through the isOpen prop.

ConfirmDialogRenderer reads the variant (default danger), a loading flag and the names of the close and confirm events. The tone comes from almadarTone, with default mapped to primary. A when expression maps the variant to an icon: trash for danger, a triangle for warning, a check otherwise. The message is read from message or description with the elvis operator, so either name works. Another when maps the size prop to a maximum width token, with Dp.Infinity for full.

```mermaid
flowchart LR
A[variant] --> B[tone and icon]
C[size] --> D[max width]
```

## The panel
Lines: 37-56

When isOpen is true, which is the default, a Box centers a panel limited to the chosen width. The top Row holds a tone-colored square with the icon and a Column with the title, the message and an optional error line. The message is drawn as plain text when it is a JSON primitive, using a smart cast from the is check, and otherwise as a render node through AlmadarNode, so authors may pass a whole child tree. A divider separates the body from the footer.

## Buttons
Lines: 57-76

The footer Row has a muted background and right-aligned buttons. Cancel is a secondary button whose event is the close event or the local action constant, and it is marked local when no close event exists, so with no event it does nothing at the kernel. The confirm button shows Loading when the loading flag is set, uses the danger or warning variant when it matches and primary otherwise, and shows a spinner through its loading argument. Both are disabled or loading together so a double submit is not sent. Button labels come from a chain of default strings: cancelText, then cancelLabel, then Cancel.

```mermaid
stateDiagram-v2
Open --> Loading : confirm tapped
Loading --> Open : host clears isLoading
Open --> Closed : close event
```

The pattern registry, defined elsewhere, maps the pattern name to this function.
