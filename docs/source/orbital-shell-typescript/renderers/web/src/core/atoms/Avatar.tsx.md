## What this file is for
Lines: 1-27
This file defines Avatar, a core atom for a user picture, with fallbacks to initials or an icon, and optional status dot and badge. It imports Icon and resolveIcon from the sibling Icon file, pressableProps, useEventBus, useTranslate, cn and domPassthrough, and core types such as AssetUrl, EventKey and EventPayload.

The doc comment on AvatarProps carries tags that the pattern tools read: accessibleName alt name, role img, the design tokens it uses, a contrast pair and a motion kind of css.

```mermaid
flowchart LR
A[Avatar] --> B[img src]
A --> C[initials]
A --> D[Icon]
A --> E[useEventBus]
```

## Props and tables
Lines: 17-128
AvatarSize and AvatarStatus are unions of literals. AvatarProps extends A11yProps and has src, alt, name, initials, icon, size, status, badge, className, onClick, action and actionPayload. The icon can be a component or a string name, as the comment says. The action prop is an EventKey that is emitted on the bus as UI: and the name, so a click can reach a .lolo program. The doc tag payloadFor action links the payload prop to the action.

Five Records keyed by the size union give classes for the avatar, its icon, the status dot and the badge, and one keyed by the status union gives colours. Because each is a Record over a union, a new size would be a compile error until every table is updated.

## Initials
Lines: 130-139
generateInitials trims the name and splits at whitespace using a regular expression. A single word gives its first two letters in upper case. Several words give the first letter of the first and the last word. It returns a string.

## The component logic
Lines: 141-189
The component takes the event bus and translation. State imgFailed starts false, and an effect resets it when src changes. This implements a fallback ladder noted in comments: a broken image falls through to initials, then icon, then the default. Initials are the provided ones or derived from the name. The icon is resolved from a string through resolveIcon, or used as is.

hasImage, hasIcon and hasInitials implement the precedence in the comment: image, explicit initials, icon, name-derived initials, default. The double negation operator on values makes booleans. An explicit icon outranks name-derived initials, so an icon is never dropped when a name is also given.

handleClick emits the action event with the payload or an empty object, then calls onClick. pressableProps makes the element keyboard accessible only when clickable.

```mermaid
sequenceDiagram
Avatar->>Avatar: resolve size and status tables
Avatar->>Avatar: choose image or initials
Avatar-->>Box: render avatar markup
```

## Rendering
Lines: 191-269
The outer div is relative. The inner div has the size classes, a muted background, a border and, when clickable, a pointer cursor and hover colour, and the pressable props and an aria-label of alt, name or initials. A nested conditional picks the img with an onError handler that sets imgFailed, the initials box showing at most two upper-case letters, the resolved icon component, or a default user icon.

A status dot is drawn when status is set, with role img and a translated label that nests a translation of the status name. A badge is drawn when it is not undefined, showing 99+ for numbers above 99. The file ends with a displayName.

## How the crate uses it
Lines: 269-271
The file does not show who uses it. The Avatar is exported through the atoms barrel, defined elsewhere.
