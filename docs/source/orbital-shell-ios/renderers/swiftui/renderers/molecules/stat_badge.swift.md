## What this file is for
Lines: 1-19
This Swift file belongs to the SwiftUI renderer set of the iOS shell. It draws the stat badge molecule: a small pill that shows an optional icon, a caption label and a value. The comment on line 4 says the tier is molecules, a grouped container styled by tokens only, so the file never hard-codes colours or spacing.

The view is a struct named StatBadgeMoleculeView that conforms to the View protocol. A protocol in Swift is like a trait: it demands a body property that returns some View. The struct holds two stored properties, props of type AnyCodable (a dynamic JSON-like value defined elsewhere) and onEvent, a closure that reports an event name and an optional payload back to the runtime.

The theme comes from the SwiftUI environment through the property wrapper Environment with the key path almadarTheme. A property wrapper is a type that adds storage behaviour to a property; here it reads a value injected by an ancestor view, so every spacing and colour below is looked up from the active theme.

At the top of body the code reads its inputs as local constants: size, a compact flag, whether a value key exists, the value parsed to an Int with a fallback of zero, the format, an asset URL that prefers iconUrl and falls back to assetUrl, the tint from the variant, and an inner padding that depends on size. The helper functions string, text and assetURL are defined elsewhere, in AnyCodable and AtomKit.

```mermaid
flowchart LR
A[props] --> B[body]
B --> C[icon or asset]
B --> D[label]
B --> E[value display]
```

## The layout and the format switch
Lines: 20-48
The body returns an HStack. First comes either an ImageRenderer when an asset URL exists, or an AtomKit icon when an icon name is given. Then a caption label is drawn with AtomKit.typo.

When a value is present, a switch on the format string decides how to show it. For hearts or bar it builds a HealthBarRenderer, but only if a max key exists. For text it draws bold body text. Every other format uses a ScoreDisplayRenderer. Swift switch statements must be exhaustive, which is why the default case is there. AtomKit.child builds the child props from the parent props plus overrides.

After the stack come modifiers, each returning a new view: horizontal and vertical padding, a translucent tint background, a rounded clip, a stroked overlay border, fixedSize so the badge does not stretch horizontally, and accessibilityElement with combined children so VoiceOver reads the pill as one item.

```mermaid
flowchart LR
A[format] -->|hearts or bar| B[HealthBarRenderer]
A -->|text| C[Bold text]
A -->|other| D[ScoreDisplayRenderer]
```

## The tone helper and the renderer entry point
Lines: 50-68
The private method tone maps the variant string to a theme colour: primary, success, warning, danger mapped to the error colour, and a default of the border colour. It is a plain switch that returns a Color.

The last function, StatBadgeRenderer, is marked with ViewBuilder and returns AnyView. AnyView erases the concrete view type so that a registry elsewhere can store every renderer under one function shape taking props, an optional modifier view and the onEvent closure. The modifier parameter is unused here. Other renderers in the molecules folder follow the same two-part shape: a struct view plus a thin Renderer function, and the registry that calls them is defined elsewhere.
