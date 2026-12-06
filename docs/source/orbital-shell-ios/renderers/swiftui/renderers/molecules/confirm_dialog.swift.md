## What this file is for
Lines: 1-31
This file draws a confirmation dialog on iOS: an icon, a title, a message and two buttons. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. ConfirmDialogMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme from the environment.

The variant property reads the variant and defaults to danger. The look property returns a labelled tuple with an icon, a tone and a confirm button variant, chosen by a switch: warning, info, default or danger as the fallback. The width property returns an optional CGFloat from the size prop, nil for full, so the caller can use nil-coalescing to fall back to infinity. The sizes come from AlmadarSizes, defined elsewhere.

```mermaid
flowchart LR
A[variant] --> B[icon]
A --> C[tone]
A --> D[confirm variant]
```

## The body
Lines: 32-78
The body draws only when isOpen is true, which defaults to true. It reads the loading flag, an error text and a tint from the theme. The message may be a plain string or a node, so the code takes the message or description prop and uses stringValue to check: text is drawn as muted text, and anything else is handed to RenderChild, a view defined elsewhere, which draws a nested pattern node. An error text appears in the error color.

Two buttons sit at the end of the dialog, a secondary cancel and a confirm. Both are ButtonRenderer children whose actions are the onClose and onConfirm event names from the props. While loading, the cancel button is disabled and the confirm shows Loading and a loading flag. The text defaults come from nested default arguments, cancelText then cancelLabel then Cancel. The container is padded as a dialog surface with a dialog shadow, and it is marked modal for accessibility.

```mermaid
stateDiagram-v2
[*] --> Open
Open --> Loading : confirm pressed
Loading --> Open : error text shown
Open --> Closed : onClose
```

## The renderer entry point
Lines: 80-87
ConfirmDialogRenderer is a ViewBuilder function that wraps the view in AnyView with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
