## What this file is for
Lines: 1-30
This file defines ScoreDisplay, a small atom that shows a score with an optional icon and label. It composes the Box, Typography, Icon and GameIcon pieces of the shared core folder.

ScoreDisplayProps extends the aria attributes without the A11yProps keys, plus A11yProps. The fields are assetUrl (a sprite, preferred over the icon), value, score (an alias of value, since schemas often bind that name), label, icon of the type IconInput, size with four steps, className, locale and displayValue. The last comment says the formatted value may come from the program's presentation expression, so the formatting decision can live in .lolo.

```mermaid
flowchart LR
A[ScoreDisplayProps] --> B[ScoreDisplay]
C[useFormatLocale] --> B
D[Intl NumberFormat] --> B
B --> E[GameIcon or Icon]
```

## Sizes and value resolution
Lines: 32-60
sizeMap maps each size to a text class. The component destructures the props, renaming locale to localeProp. useFormatLocale returns the ambient locale, and the prop wins when present.

The resolved value is a nested conditional. It uses value if it is a number and not NaN, otherwise score under the same test, otherwise zero. Number.isNaN is used, which unlike the global isNaN does not coerce its argument. The runtime test on a typed number guards against bad data from a program.

The text is displayValue when given, otherwise a new Intl.NumberFormat for the locale formats the number. Intl is the standard internationalization object, and the nullish operator keeps an empty string displayValue.

## Rendering
Lines: 62-84
A flex Box with bold text and the size class wraps the content. A nested conditional picks an icon: the GameIcon when assetUrl is set, otherwise a span holding Icon. If the icon is a string, Icon gets it as a name, otherwise as an icon object. Otherwise null renders nothing. The label shows in a muted span, and the number in a span with tabular figures. The file ends with a displayName.

```mermaid
sequenceDiagram
Program->>ScoreDisplay: value or score
ScoreDisplay->>Intl: format with locale
ScoreDisplay-->>Program: text on screen
```

## How the crate uses it
Lines: 84-84
Parent components such as the game HUD are defined elsewhere. Nothing here is a default export, so users import it by name.
