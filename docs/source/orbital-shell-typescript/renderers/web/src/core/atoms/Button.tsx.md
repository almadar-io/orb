## What this file is for
Lines: 1-74
This file defines Button, the core button atom. It can render a native button or, when given an href, an anchor that looks the same. It handles icons, a busy state and a declarative action that emits an event on the bus.

Imports include actionTestId from @almadar/core, the Loader2 spinner icon from lucide-react, usePendingAction from lib/pendingDispatch, useEventBus, the Icon and AtlasImage atoms, followHref, the navigation stack hook and cn. Several are defined elsewhere.

ButtonVariant is a union of eight names and ButtonSize of three. The doc tags on ButtonProps give the accessible name, role, tokens and contrast pair for tooling. ButtonProps extends the button HTML attributes minus the A11yProps keys and onClick, plus A11yProps, and then declares its own onClick, which takes an event of a button or an anchor, because the same props serve both elements. Fields include isLoading, icon props with aliases, iconAsset, action and actionPayload, label typed VisibleText from core, disabled, htmlType (type is reserved for the pattern discriminator), href and a test id.

```mermaid
flowchart LR
A[ButtonProps] --> B[Button]
C[usePendingAction] --> B
D[useEventBus] --> B
B --> E[button element]
B --> F[a element with href]
```

## Styles and icon resolution
Lines: 76-179
variantStyles is an object of class strings joined from arrays, cast as a Record of string to string, and then an alias entry destructive is assigned to danger, so schemas that say destructive work. sizeStyles and iconSizeStyles map sizes to classes. The cast is a pragmatic choice, since the alias is not part of the union.

IconLike is a component type with an optional class name. isIconLike is a type guard, a function returning v is IconLike, that checks for a render function, which is how a forwardRef component looks. resolveIconProp takes a node, a component, a name or nothing, and a size class. A string becomes an Icon by name, so it picks the active icon family. A function becomes a component element. A valid element is returned as is. A forwardRef object is rendered as a component. Anything else is treated as a node.

## The component, state and handlers
Lines: 181-267
Button is built with forwardRef. It destructures its props and renames type to nativeType and icon to iconProp. It takes the event bus and navigation stack. usePendingAction returns a pending flag and an activate function, so the button shows busy while the dispatches it started are still running. busy is the loading flag or pending. inert is disabled or busy.

A comment describes a focus rule: a focused control never leaves the tab order. While focused, disabled turns into aria-disabled so activation is ignored, and the native disabled attribute is set only once focus leaves, so the user does not lose their place. The state variable focused tracks this.

emitAction does nothing without an action and otherwise calls activate with a function that emits the event with a pending key. handleClick ignores activation when inert, otherwise emits and calls the caller's handler. Focus and blur handlers set the state and call the caller's handlers. The classes are composed with cn, covering the base, variant, size, busy cursor and the disabled and focused combination. The test id is the explicit one or derived from the action.

## The content
Lines: 269-296
A busy button keeps its size: the label keeps its space and becomes invisible while a spinner overlays the centre, so a state never changes outer dimensions. The content is a fragment with an optional spinner, a left icon, the children or the label, and a right icon. A comment explains a subtle bug avoided here: runtime slot projection passes children as an often empty array, which is truthy, so a bare children or label would drop the label. The code checks the array length instead.

```mermaid
sequenceDiagram
User->>Button: click
Button->>Button: handleClick
Button-->>User: onClick or event emitted
```

## Link and button output
Lines: 298-351
When href is a non-empty string, the component renders an anchor. Its click handler ignores clicks when disabled or busy, emits the action and calls onClick, and returns if the caller prevented the default. It lets the browser handle modified clicks, such as with the command key. It also lets the browser follow absolute links when the navigation stack is inert, and otherwise prevents the default and calls followHref with the navigation stack, so an in-app path navigates without a page load.

Otherwise it renders a button with a type of htmlType, the native type or button, disabled only when disabled and not focused, aria-disabled and aria-busy, and the handlers. The file ends with a displayName.

## How the crate uses it
Lines: 351-351
Other components such as the audio toggle and the debug UI use Button from here, and the pending dispatch and navigation code it calls are defined elsewhere.
