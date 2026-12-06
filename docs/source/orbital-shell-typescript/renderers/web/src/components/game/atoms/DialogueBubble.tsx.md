## What this file is for
Lines: 1-17
This file defines DialogueBubble, a small React atom in the web renderer's game component set. It shows a speaker name, a line of dialogue and an optional portrait, the way a game shows a character speaking.

It sits in the atoms folder of the game components, so it is a leaf piece. It imports its building blocks (Box, Typography, GameIcon, cn, domPassthrough, useTranslate) from the shared core folder of the web renderer, and the types A11yProps and Asset from @almadar/core, so the shell never redefines them.

Above the component there is a constant, MOOD_RING_CLASS, a Record from string to string. It maps each mood name to a Tailwind border colour class. A Record type is a plain lookup table whose keys and values are typed.

```mermaid
flowchart LR
A[MOOD_RING_CLASS] --> B[DialogueBubble]
C[useTranslate] --> B
D[GameIcon] --> B
B --> E[Box]
```

## The props interface
Lines: 18-37
DialogueBubbleProps is an interface that extends two things at once: React.AriaAttributes with the keys of A11yProps removed through Omit, and A11yProps itself. Omit is a utility type that builds a new type without the named keys, so the core accessibility props win over the React ones without a conflict.

The fields are speaker, text, portrait, position, mood, revealedChars and className. Position and mood are string literal unions, so the compiler rejects any other value. The comment on revealedChars says the .lolo program drives a typewriter effect by raising a counter on the entity from a tick until it reaches the text length. The component itself holds no timer: the state lives in the program, and this file only renders what it is given.

## The component body
Lines: 39-55
DialogueBubble is a plain function component. Its parameter list destructures the props, renames speaker and text to speakerProp and textProp, gives position a default of bottom and mood a default of neutral, and gathers everything else into a rest object with the spread operator.

The useTranslate hook returns a function t. The speaker falls back to a translated default string when the prop is absent, using the nullish operator, which only replaces null or undefined and not an empty string. The same is done for text.

The visibleText value implements the typewriter. When revealedChars is undefined the whole text shows. Otherwise Array.from(text) splits the string into Unicode code points rather than UTF-16 units, so emoji and other wide characters are not cut in half. The result is sliced to the floored, non-negative count and joined back into a string.

```mermaid
sequenceDiagram
Program->>DialogueBubble: text and revealedChars
DialogueBubble->>useTranslate: t for defaults
DialogueBubble->>DialogueBubble: slice to visibleText
```

## The rendered tree
Lines: 56-84
The component returns a Box. Rest is passed through domPassthrough, which filters the leftover props down to those safe to put on a DOM element. The cn helper joins class names, here the base layout classes, one corner made square depending on position (the bottom-left for a top bubble, the top-left for a bottom bubble), and any className from the caller.

When a portrait exists, a round Box wraps a GameIcon with the portrait as assetUrl. The ring colour comes from indexing MOOD_RING_CLASS with the mood, and a transition class makes the colour fade when the mood changes. A column Box then holds the speaker in a Typography span, drawn only when speaker is truthy, and the visible text in a second span.

The last line sets displayName on the function, which helps React developer tools and error messages show a readable name.

## How the crate uses it
Lines: 84-84
This file does not say who imports it. Its comments point to the .lolo programs that set mood and revealedChars through the pattern pipeline, and the sibling HealthBar is named as using the same CSS-driven idiom. Where the component is registered as a pattern is defined elsewhere, probably in the molecules index and the patterns file of the game folder.
