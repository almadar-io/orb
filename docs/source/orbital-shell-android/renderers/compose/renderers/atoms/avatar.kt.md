## What this file is for
Lines: 1-22
avatar.kt defines AvatarRenderer, the Compose function for the avatar pattern: a round picture or initials, with an optional status dot, a badge and a tap action. It is in generated.patterns.core under atoms. The imports add clickable, background, clip, FontWeight and Coil's SubcomposeAsyncImage family for loading the picture.

## Reading props and sizing
Lines: 23-45
The function reads the theme palette and then the props: name, initials, icon, status, badge and action. When initials is missing, it derives them from the name: trim, split on spaces, drop empty parts, take two, and join the uppercase first letter of each. The diameter comes from a when expression on the size prop, as a multiple of the default icon size from LocalAlmadarIconography, with md as the default branch. The shape is a pill corner from almadarShape, and the image source comes from assetUrl.

A multiplication like base * 1.5f works because Dp has operator functions for floats, a small example of operator overloading in Kotlin.

## Face, image and tap
Lines: 46-74
faceFallback is a composable lambda value. In a centered Box it draws the initials with a medium weight text style, or, if there are none, an icon named by the icon prop or user, at half the diameter.

The tapped modifier starts as a sized, clipped box. If an action name exists it adds clickable, which calls onEvent with the action and eventEnvelope, plus a verification tag from almadarActionId. A Box carries the description label, and a Surface with the muted colors holds the face. With no source it draws the fallback. With a source it uses SubcomposeAsyncImage with ContentScale.Crop, and a when over painter.state shows the image on success, the fallback on error and an empty Box while loading.

```mermaid
stateDiagram-v2
[*] --> Loading
Loading --> Image : success
Loading --> Fallback : error
Image --> [*]
Fallback --> [*]
```

## Status dot and badge
Lines: 75-101
When status is set, a Box aligned to the bottom end and a quarter of the diameter wide draws a ring: a background colored dot, padded by the standard border width, containing another dot. The inner color is the muted foreground for offline and otherwise the solid color from almadarTone, which maps names such as online or busy to theme colors.

When badge is set, a small Surface aligned to the top end uses the error colors and shows the badge text in the xs type style.

```mermaid
flowchart LR
A[AvatarRenderer] --> B[Face or image]
A --> C[Status dot]
A --> D[Badge]
B --> E[Tap action]
```

The pattern registry in another file maps avatar here, and the event envelope and tag helpers come from RenderersCommon.kt and AtomKit.kt.
