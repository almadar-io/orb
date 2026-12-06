## What this file is for
Lines: 1-45
Alert.tsx defines the Alert molecule: a boxed message in one of four moods with an optional title, actions and a dismiss button. It lives in the molecules folder of the web renderer's core components, built from atoms: Box, Icon, Typography, HStack and Button, all imported from the core barrel along with cn, useEventBus, useTranslate and domPassthrough.

AlertVariant is a string literal union of info, success, warning and error. AlertProps extends A11yProps and carries a JSDoc block with tags @role status, @tokens and @motion none, which other tooling can read as metadata. The props include children and a message alias typed VisibleText, a core type for text that users see, then variant, title, dismissible, onDismiss and onClose, actions, an icon of type IconInput, className and dismissEvent. dismissEvent has the type EventKey, so only a valid event name type is accepted, and the comment says it emits UI:{dismissEvent} on the bus.

```mermaid
classDiagram
AlertProps --|> A11yProps
AlertProps --> AlertVariant : variant
AlertProps --> EventKey : dismissEvent
Alert --> AlertProps
```

## Variant lookup tables
Lines: 47-66
Three Record<AlertVariant, string> constants map each variant to a border class, an icon colour class and a default icon name. A Record keyed by a union forces an entry for each variant, so adding a variant breaks the build until all three tables are updated. Choosing styles by lookup instead of a chain of if statements keeps the component body short.

## The component logic
Lines: 68-93
Alert destructures its props with defaults variant info and dismissible false, and gathers the rest. It gets the event bus and the t function. handleDismissCallback picks onDismiss or onClose, so two names reach the same behavior. handleDismiss emits UI: plus dismissEvent with an empty payload when set, then calls the callback through optional chaining.

content takes children when defined, otherwise message, using the nullish operator. isUrgent is true for error and warning, which controls the ARIA role: alert for urgent messages, which assistive tools announce at once, and status for calmer ones.

## The markup
Lines: 95-139
The outer Box spreads domPassthrough of the rest, sets a surface background, border, padding and merged classes, adds the role and a data-pattern attribute. Inside, an HStack lays out the icon, the body and the dismiss button. For the icon, a non-string value is treated as a component and passed as icon, while a string or nothing is passed as a name falling back to the variant's default icon. The body shows an optional h6 title, the content and an actions row. A ghost icon-only Button with an x icon appears if the alert is dismissible, has a dismissEvent or has a callback, labelled through t for accessibility.

```mermaid
stateDiagram-v2
[*] --> Shown
Shown --> Dismissed : click close
Dismissed --> [*]
```

## How the rest of the crate uses it
Lines: 139-139
displayName is set at the end. Other molecules and patterns in the renderer mount Alert to report status. Whether the component hides itself after dismissal is up to the caller, since this file keeps no open state. The core barrel, the bus and the A11y types are defined elsewhere.
