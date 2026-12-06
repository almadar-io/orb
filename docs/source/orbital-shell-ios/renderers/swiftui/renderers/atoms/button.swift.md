## What this file is for
Lines: 1-11
This file renders the button pattern for the iOS shell. It is in the atoms tier of the SwiftUI renderers. ButtonAtomView holds props and onEvent and reads two environment values: the theme and openURL, a SwiftUI function that opens links outside the app.

## The body
Lines: 12-39
The body reads the variant (default primary), the size (default md), the isLoading flag and the action name. The label comes from AtomKit.text, or, when that is empty, from the children, mapped with compactMap through AtomKit.scalar and joined. The compactMap method drops nil results. Leading and trailing icons come from leftIcon or icon and rightIcon or iconRight.

The Button is built with activate as its action. Its label is a ZStack: an HStack of optional icons and text that is made invisible while loading, and a ProgressView tinted by the button tone's foreground color while loading. The style is AtomButtonStyle with the theme, variant and size, defined elsewhere. The button is disabled when disabled or loading is true, and its accessibility label uses aria-label or the label. While loading it gains the updatesFrequently trait, and atomAction tags it for the verifier.

```mermaid
flowchart LR
A[ButtonAtomView] --> B[HStack label]
A --> C[ProgressView]
A --> D[AtomButtonStyle]
```

## The activate function
Lines: 41-51
The private function activate sends the action event with eventEnvelope(props) if an action is named. It then looks at href. An empty href or one starting with a hash stops there. An absolute href, per AtomKit.isAbsoluteHref, becomes a URL and is passed to openURL. Any other href is a route inside the app, so the code sends the AtomKit.navigateEvent with a payload holding the url. The envelope for that event is built from an empty dict, so no sourceTrait is attached.

```mermaid
sequenceDiagram
participant User
participant Button as activate
participant Host as onEvent
User->>Button: tap
Button->>Host: action
Button->>Host: navigate with url
```

## The renderer
Lines: 54-61
ButtonRenderer wraps the atom in AnyView. CorePatternRegistry stores it under button.
