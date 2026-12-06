## What this file is for
Lines: 1-86

This file defines PageHeader, the top block of a page: breadcrumbs, a title with an icon and status badge, a subtitle, a back button, action buttons, and optional tabs. It sits in the web renderer's molecules folder and composes the sibling molecules Menu, Breadcrumb and Tabs with the Button, Icon, Typography, Badge and Box atoms.

Several types are exported. PageBreadcrumb has a label and an optional href. SchemaAction describes an action: a label and optional navigatesTo, onClick, event, variant, icon, loading and disabled. The event field has the type EventKey from the core package, so it names a trait event. PageHeaderStatus is a label with a variant drawn from a union of five strings.

PageHeaderProps extends A11yProps. The skeleton prop has the type SkeletonSpec from the core package and tells the host which placeholder to show while a server render is in flight. The title and subtitle accept string or number, because generated code passes entity data of either kind. The status may be an object or a bare string. Collections are typed readonly, so the component promises not to change what it is given.

MAX_VISIBLE_ACTIONS is a constant of two, taken from a UX rule named in the comment.

```mermaid
classDiagram
PageHeaderProps --> SchemaAction : actions
PageHeaderProps --> PageHeaderStatus : status
PageHeaderProps --> PageBreadcrumb : breadcrumbs
PageHeaderProps <|-- A11yProps
```

## State and handlers
Lines: 87-129

PageHeader is a React.FC with destructured props. backEvent defaults to the string BACK. The component reads the event bus, a navigation stack from useNavStack, and the translate function.

statusBadge normalizes the status. If it is a string, an empty string gives undefined and any other string becomes an object with a label. Otherwise the value passes through.

handleBack emits UI: plus the back event. The comment says a trait's state machine handles it and may transition or navigate, so the component does not navigate itself.

createActionHandler is a function that returns a function, a closure over one action. When clicked it emits the action's event if present, goes to a URL on the nav stack if navigatesTo is set, and calls onClick if present. All three can run in one click.

```mermaid
sequenceDiagram
Button->>createActionHandler: onClick
createActionHandler->>eventBus: emit UI event
createActionHandler->>navStack: goTo navigatesTo
```

## Title row and actions
Lines: 130-232

The root Box passes DOM attributes through domPassthrough. Breadcrumbs are mapped into the shape Breadcrumb expects. The header row shows an optional back Button, with an rtl scale class that flips the arrow in right-to-left languages, then the icon. The icon is either a string name or an object, so a typeof check chooses between the name prop and the icon prop. The title is rendered as an h1 with String of the value, or an empty string when null, since the loose comparison with null covers undefined too.

Actions are split by MAX_VISIBLE_ACTIONS. slice takes the first two and maps them to Buttons. The first defaults to primary and the others to secondary. Each has data-event and a test id from actionTestId, and the second is hidden on narrow screens with a Tailwind class. When there are more than one action, a compact overflow Menu appears only on small screens with everything after the first, and when there are more than two, a second Menu with the rest appears on larger screens. Menu items copy the label, icon, disabled state and a variant, where only danger maps to danger.

## Tabs and the end of the file
Lines: 233-249

If tabs exist, the Tabs molecule receives them mapped to id, label and badge, in the underline variant. Children are rendered last as custom content. The component is exported by name with a displayName. Which pages mount it is defined elsewhere. In this file it is controlled for tabs through activeTab and onTabChange, and event driven for back and action clicks.
