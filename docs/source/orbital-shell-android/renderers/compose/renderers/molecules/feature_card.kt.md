## What this file is for
Lines: 1-31

This file renders a feature card on Android: an icon, a title, a description and an optional link. It is a molecule renderer in the Compose shell with props as JSON, a Modifier and an onEvent callback. The feature grid in feature_grid.kt builds cards of this kind.

FeatureCardRenderer reads the icon, an href, the variant (default bordered) and the size (default md). It reads the density tokens and the platform's URI handler from composition locals. The card padding comes from a when on the size: small, large or medium padding tokens. The gap between elements comes from almadarSpaceFor with the size name.

```mermaid
flowchart LR
A[size] --> B[padding token]
A --> C[gap token]
```

## Interactive and plain cards
Lines: 32-47

The surface Modifier is a var that starts as full width with an accessibility label. For the interactive variant with an href, the Modifier is rebuilt with clickable, the Button role and a handler that opens the address through the URI handler. So the whole card is the link. Building the Modifier in steps with a var keeps the chain readable when only one variant adds a click.

An AlmadarPanel draws the card, muted for the default variant. Inside a padded Column are an optional primary glyph, larger for sizes other than small, the title in h4 and the description in muted body text. When there is an href but the variant is not interactive, a ghost Learn more button, labelled from the linkLabel prop, opens the same address.

```mermaid
sequenceDiagram
User->>Card or button: tap
Card or button->>LocalUriHandler: openUri href
```

Unlike most renderers here, links open directly through the platform URI handler and send no event to the kernel. The pattern registry, defined elsewhere, maps the pattern name to this function.
