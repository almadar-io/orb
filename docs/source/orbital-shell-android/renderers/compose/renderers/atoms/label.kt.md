## What this file is for
Lines: 1-14
label.kt defines LabelRenderer, the Compose function for the label pattern, a short bold caption that can carry a required marker, typically placed above a form field. It is in generated.patterns.core under atoms, imports FontWeight and uses the shared renderer signature.

## Finding the text
Lines: 15-23
The function reads the palette and then the text. childText is read through a chain: props cast to JsonObject with the safe cast, the children key, then a cast to JsonPrimitive and contentOrNull, ending in an elvis to an empty string. This handles the case where the label text arrives as a plain string child instead of a text prop. text prefers the text prop and falls back to childText. Each cast gives null instead of throwing when the shape is wrong.

## Drawing
Lines: 24-28
A Row carries an aria-label description. It draws the text in the sm size, bold, in the foreground color, and, when the required flag is true, a second Text with a space and an asterisk in the error color. Splitting the asterisk into its own Text lets it take another color.

```mermaid
flowchart LR
A[text or child] --> B[Bold text]
C[required] --> D[Red asterisk]
```

The registry maps label to this function, and form field patterns elsewhere in the crate use it for their captions.
