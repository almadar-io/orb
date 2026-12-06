## What this file is for
Lines: 1-10
This file renders the avatar pattern: a round picture, initials or icon, with an optional status dot and badge. It is in the atoms tier of the iOS SwiftUI renderers. AvatarAtomView stores props and onEvent and reads the theme from the environment.

## The body
Lines: 11-51
The body reads the size token, defaulting to md, turns it into a diameter, and finds the accessible name from the alt prop, falling back to name and then initials. A ZStack aligned bottom trailing holds the face, clipped to a pill and given a border using atomClip and atomBorder, which are defined elsewhere in the atoms layer.

If the status prop is set, a small circle is drawn in the corner with a color from AtomKit.statusColor. An overlay at the top trailing corner shows the badge text in bold with the primary colors. The overlay uses a closure that can contain a let binding and an if, which a ViewBuilder allows.

At the end the code branches on the action prop. Without it the avatar is one combined accessibility element. With it, the avatar is wrapped in a Button that calls onEvent with the action and eventEnvelope(props), styled plain and tagged with atomAction.

```mermaid
flowchart LR
A[AvatarAtomView] --> B[face]
A --> C[status dot]
A --> D[badge]
A -->|action set| E[Button]
```

## Face, fallback and size
Lines: 53-99
The face function is marked ViewBuilder so it can return different view types from if branches. It reads src, name, initials, with AtomKit.initials as the default, and the icon, defaulting to user. A nested conditional picks a font key from the size token. With a src it uses AsyncImage, scaled to fill; on error it shows the fallback and while loading it shows the muted color.

The fallback function shows the first two initials in uppercase on the primary color when initials exist and no icon prop is set. Otherwise it shows a system image from IconMap.resolve over the muted color.

The diameter function switches on the token and returns spacing values: space6 for xs, space8 for sm, space12 for lg, twice space8 for xl and space10 otherwise.

```mermaid
flowchart LR
A[face] -->|src| B[AsyncImage]
B -->|error| C[fallback]
A -->|no src| C
C --> D[initials or icon]
```

## The renderer
Lines: 102-109
AvatarRenderer returns the atom inside AnyView. CorePatternRegistry registers it under avatar.
