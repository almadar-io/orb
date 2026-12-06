## What this file is for
Lines: 1-20
This file renders the notification molecule, a toast style message with an icon, title, message, optional action and dismiss button. It lives in the iOS shell's SwiftUI renderers in the molecules tier.

NotificationMoleculeView is a struct conforming to View with props, onEvent, the theme and a State flag named dismissed. The body reads the variant, which defaults to info, and asks AtomKit.tone, defined elsewhere, for the matching theme color. It reads the dismiss and action event names, the action label, and a duration in milliseconds that defaults to 5000. The icon is chosen by a nested conditional: success, error and warning each have their own, and everything else gets info.

## The toast layout
Lines: 21-55
Nothing is drawn once dismissed is true. Otherwise an HStack holds the icon, a text column and the controls. The text column has an optional h6 title, the message, and an action button when both a label and an event exist. That button calls onEvent directly in its closure.

A badge appears when the badge prop has a scalar value. A dismiss button appears unless dismissible is false, and calls the private dismiss function.

Modifiers then style the toast: padding, a card background, a rounded clip, a tone colored strip along the leading edge, a tone colored border, the toast shadow, and an accessibility container marker.

```mermaid
flowchart LR
A[Icon] --> B[Title and message]
B --> C[Action button]
C --> D[Badge]
D --> E[Dismiss button]
```

## Auto dismiss and dismiss
Lines: 56-67
The task modifier runs an async closure when the view appears and again if its id, the duration, changes. It exits early with guard unless the duration is positive, there is no action button and a dismiss event exists. Otherwise it sleeps for the duration using Task.sleep, which takes nanoseconds, so the milliseconds are multiplied by a million. try? ignores a cancellation error. If the task was not cancelled, it calls dismiss. SwiftUI cancels the task automatically when the view goes away.

The dismiss function sets dismissed to true and, when an event name exists, sends it through onEvent with an envelope.

```mermaid
stateDiagram-v2
[*] --> Visible
Visible --> Dismissed : button tap
Visible --> Dismissed : timer ends
Dismissed --> [*]
```

## The public renderer
Lines: 70-77
NotificationRenderer is the ViewBuilder entry returning AnyView with props, an unused modifier and an escaping onEvent. The shell's renderer registry, defined elsewhere, calls it.
