## What this file is for
Lines: 1-22
badge.kt defines BadgeRenderer, the Compose function for the badge pattern, a small pill with text, an optional icon and an optional remove button. It is in generated.patterns.core under atoms. The imports add border, clickable and FontWeight. The signature is the common one: props, modifier and onEvent.

## Text and colors
Lines: 23-50
The function reads the palette, the variant, size, label and an optional numeric amount. The amount defaults to Float.NaN, which means absent, and the code prints it as an integer when it has no fractional part, otherwise as is. The visible text joins the label and the amount with a space.

Then it reads icon, onRemove and removeLabel, defaulting the label to Remove plus the text. almadarTone turns the variant name into a solid color and a contrasting color. Booleans solid and bordered split the variants: primary and secondary are solid fills, the rest get a border. Two when expressions without a subject choose the container and content colors, and a third picks the border color. The text style, horizontal padding and vertical padding each come from a when on the size name that returns a token name which is then looked up through almadarType or almadarSpaceFor.

```mermaid
flowchart LR
A[variant] --> B[almadarTone]
B --> C[container color]
B --> D[content color]
B --> E[border color]
```

## Drawing the pill
Lines: 51-80
Nothing is drawn unless there is text, an icon or a remove event. The Surface has a pill shape, the container color and an accessibility label. When bordered, a border modifier from almadarBorder is added with the standard width and the border color.

Inside, a Row aligns its items to the center with the xs gap. It draws the icon if named, then the text in bold, or, when there is no text, the node's children through RenderChild. If a remove event exists, a close icon is drawn with a description for accessibility, sized like the main icon, and clickable. Its click calls onEvent with the remove event and eventEnvelope of the props, and almadarTag with almadarActionId marks it as a verification target.

```mermaid
sequenceDiagram
participant User
participant Icon as Close icon
participant App as onEvent
User->>Icon: tap
Icon->>App: onRemove event
```

The registry maps badge to this function, and AtomKit.kt calls it back through AlmadarBadge.
