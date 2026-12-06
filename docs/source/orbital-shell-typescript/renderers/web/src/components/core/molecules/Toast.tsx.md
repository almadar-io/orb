## What this file is for
Lines: 1-53

This file defines Toast, a small notification that appears, can show an action button, and dismisses itself after a time. It sits in the web renderer's molecules folder and uses the Box, Icon, Typography, Button and Badge atoms, the event bus and translation. The toast is controlled by its parent: it tells the parent when it is dismissed, and the parent removes it.

ToastVariant is a union of four strings. ToastProps extends A11yProps and has the variant, a message, an optional title, a duration, a dismissible flag, onDismiss, an action label and handler, a badge, className, and two declarative events, dismissEvent and actionEvent, typed EventEmit of an empty record. The doc on duration says zero means no auto-dismiss, the timer pauses on hover or focus, and a toast with an action never auto-dismisses.

## Style tables
Lines: 54-78

variantClasses, iconMap and iconColors are Record types keyed by the variant union, so every variant must define all three. The variant classes use the theme's border color variables, the icon map gives Lucide icon names, and the colors are text classes.

```mermaid
flowchart LR
A[ToastVariant] --> B[variantClasses]
A --> C[iconMap]
A --> D[iconColors]
```

## State, dismissal and the timer
Lines: 79-143

The component destructures defaults: info variant, 5000 milliseconds and a dismiss button. The leaving state implements a self-managed exit. A dismiss does not call the parent at once. It sets leaving, which switches the CSS animation to the out animation, and the real dismissal runs only when that animation ends, so the parent keeps the toast mounted through its exit.

doRealDismiss emits UI: plus the dismiss event when configured and calls onDismiss. handleDismiss returns if already leaving, which prevents a double dismiss. handleAction emits the action event and calls onAction. handleAnimEnd checks that the animation event came from the toast itself, by comparing target and currentTarget, since animation events from children bubble, then finishes the dismissal if leaving.

hasAction is true when there is a label and some way to act. paused is state, and remainingRef holds the time left in a ref so it survives renders. One effect resets the remaining time when the duration changes.

The timer effect returns early if the duration is zero or less, if there is an action, if paused, or if no dismissal channel exists. Otherwise it records the start time and sets a timeout for the remaining time. Its cleanup clears the timer and subtracts the elapsed time from the ref, so when hover pauses the toast and then resumes, the countdown continues with what was left. The comment at the end of the dependency list says handleDismiss is stable, which is the reason it is not listed.

```mermaid
stateDiagram-v2
[*] --> paused : onMouseEnter
paused --> [*] : onMouseLeave
[*] --> leaving : handleDismiss
leaving --> [*] : handleAnimEnd
```

## Markup and the crate
Lines: 144-214

The root Box is classed with a minimum width only from the sm breakpoint up and a maximum width that is clamped to the viewport, per the comment, so a phone never gets a toast wider than the screen. Its animation class switches with leaving. Its role is alert for errors and warnings, which are announced at once, and status for the others, which are announced politely. Mouse and focus handlers set the paused flag.

Inside, a row shows the variant icon, then a column with an optional title, the message and an optional ghost action Button, and then a column with an optional Badge and a dismiss Button with a translated label.

Toast is exported by name with a displayName. The component that stacks and removes toasts is defined elsewhere; this file only reports dismissal through onDismiss and the dismiss event.
