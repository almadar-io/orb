## What this file is for
Lines: 1-19
This file renders the app header molecule for the iOS shell: a menu toggle, a brand, optional navigation, a search field, action slots and a user avatar. It lives in the SwiftUI renderers under molecules, the tier of token styled grouped containers.

HeaderMoleculeView is a struct conforming to View. It reads the theme and the system openURL action from the environment, and keeps the search text in a State property named query. An explicit init copies props and onEvent. The onEvent parameter is marked escaping, which Swift requires because the closure is stored beyond the call. The look computed property defaults to compact-bar.

## The body
Lines: 20-59
The body first checks the shared loading and error states. A loading header shows a SkeletonRenderer, and an error shows red text, both defined as shared helpers elsewhere. Otherwise a VStack holds one HStack and a divider.

The HStack builds the bar left to right. It shows a menu toggle button when showMenuToggle is on, whose icon switches between menu and x according to isMenuOpen. Then the brand, then navigation only for the desktop variant, a Spacer, an optional search InputRenderer whose onChange closure stores the typed value in query, the actions slot, and an avatar when a user is present. Padding and minimum height depend on the look, so hero and editorial looks are taller.

```mermaid
flowchart LR
A[Menu toggle] --> B[Brand]
B --> C[Navigation]
C --> D[Search]
D --> E[Actions and avatar]
```

## Brand, navigation and avatar
Lines: 61-117
The brand property builds a logo and a name. The logo comes from the logo prop or an asset URL helper, and the type size depends on the look. AtomKit.navigate resolves a target with an event or an href. The tap gesture sends the event through eventEnvelope when one exists, and otherwise opens the URL with openURL if it has a scheme. Accessibility modifiers combine the children, add the button trait only when a target exists, and label the element with the brand name.

The navigation property maps navigationItems to ButtonRenderer values, secondary when active and ghost otherwise, using AtomKit.linkProps. The avatar property builds an AvatarRenderer from userAvatar and userName, using the optional chaining and nil coalescing operators for safe defaults.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Error : error text
Error --> Bar : ready
Bar --> [*]
```

## The public renderer
Lines: 120-127
HeaderRenderer is the ViewBuilder entry returning AnyView, taking props, an ignored modifier and an escaping onEvent. The shell's registry, defined elsewhere, calls it for the header pattern.
