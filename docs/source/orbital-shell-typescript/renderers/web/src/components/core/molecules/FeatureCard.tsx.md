## What this file is for
Lines: 1-44

FeatureCard is a React molecule in the web renderer of the TypeScript shell. It is an icon led card that pairs a title and a description to call out one product feature, with an optional link. The header says it composes the Card, VStack, Icon, Typography and Button atoms.

The doc comment on the props carries a capabilities tag, which other tooling reads to find components by what they do. FeatureCardProps extends A11yProps and has an optional icon, a required title and description, an href, a link label, a card variant and a size, each a string literal union. Required props use no question mark, so the compiler rejects a card with no title.

## Lookup tables
Lines: 45-56

iconSizeMap and gapMap are plain objects typed as Record from string to a union of size names. They translate the card size into an icon size and a stack gap. A table like this replaces a chain of conditionals, and the data stays in one place. The key type is string rather than the size union, so a lookup with an unknown key is not caught by the compiler.

## The component
Lines: 57-86

FeatureCard destructures its props with defaults for the variant and the size and keeps the rest. It reads the translate function. renderIcon is a local function that returns null when there is no icon. Otherwise it renders the Icon atom and passes the icon either as a component or as a name depending on whether it is a string, using typeof. The unused side gets undefined.

handleLinkClick opens the href in a new tab with the noopener and noreferrer features, which stops the new page from reaching back into the opener.

```mermaid
flowchart LR
A[Props] --> B[Icon]
A --> C[Title and text]
A --> D[Link button]
B --> E[Card]
C --> E
D --> E
```

## Rendering and use
Lines: 87-122

The Card gets the variant, the size as padding and a class that adds a hover border for the interactive variant. When the variant is interactive and an href exists, pressableProps turns the whole card into a clickable and keyboard reachable element that calls the link handler. Otherwise it passes undefined.

Inside, a VStack holds the icon, an h4 title that gets a smaller text class for the small size, a muted description, and a ghost link Button. That button shows only when there is an href and the variant is not interactive, because the interactive card is already the link. The label falls back to a translated Learn more text.

FeatureGrid, in the next file, renders many of these from a list. The Card and the other atoms are defined in the renderer core.
