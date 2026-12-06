## What this file is for
Lines: 1-39

This file defines SocialProof, a block that shows trust signals in one of three ways: company logos, customer quotes, or technology badges. The header says it is composed of HStack, SimpleGrid, Card, Badge, Box and Typography. It sits in the web renderer's molecules folder.

SocialProofItem is an interface with an optional logo url, a required name and an optional quote. SocialProofProps extends A11yProps and has the items list, a variant that is one of three string literals, and className. Using one shape for all three variants keeps the data simple: each variant reads only the fields it needs.

```mermaid
classDiagram
SocialProofProps --> SocialProofItem : items
SocialProofProps <|-- A11yProps
```

## The three variant components
Lines: 40-100

Each variant is a small private React.FC that takes the items, with an inline props type. LogosVariant renders a centered, wrapping row. Each item is a Box that is faded until hovered, with the logo drawn as a background image set through an inline style and a template string, followed by the name as a caption. Using a background image avoids needing alt text, since the name is shown as text.

QuotesVariant picks a column count from the number of items: three if there are at least three, two if at least two, and one otherwise, with nested ternaries. The result is cast with as one, two or three because the computed number is typed as a plain number but the SimpleGrid prop accepts only a union of literals. Each item becomes a bordered Card with an italic quote, using the HTML entities for curly quotes, and the name.

BadgesVariant renders each name as a Badge in a wrapping row. The key in all three is the name, so names must be unique within a list.

Each variant gets a displayName with a dotted name, which makes the developer tools tree easier to read.

```mermaid
flowchart LR
A[SocialProof] --> B[LogosVariant]
A --> C[QuotesVariant]
A --> D[BadgesVariant]
C --> E[SimpleGrid]
```

## The component and the crate
Lines: 101-116

SocialProof defaults variant to logos and renders a Box that spreads the passthrough attributes. Three conditional expressions using the and operator choose which variant to render. Only one of the three comparisons is true, so one variant appears.

The component is exported by name with a displayName. The three variant components are not exported, so other files can use them only through SocialProof. Which landing pages render it is defined elsewhere.
