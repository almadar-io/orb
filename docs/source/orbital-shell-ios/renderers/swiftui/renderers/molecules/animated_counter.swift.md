## What this file is for
Lines: 1-45
This file draws the animated counter molecule on iOS: a big number that counts up to its value. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only.

CountingText is a small struct that conforms to View and Animatable. Animatable asks for an animatableData property, here a getter and setter over the Double number. SwiftUI changes that value many times during an animation and redraws the body each time, so the text shows each intermediate number. The view holds a render closure that turns a number into text and an onEvent closure, and its body asks TypographyRenderer, defined elsewhere, to draw the text.

AnimatedCounterMoleculeView holds the props as an AnyCodable value, the theme from the environment, the system reduce-motion flag from the environment and a State number named shown, which starts at zero. The body parses the value text into a prefix, a number, a suffix and a count of decimals. When a number exists it draws CountingText with the current shown value, calls settle on appear and again when the target changes through onChange. When no number can be found, it draws the text as it is.

```mermaid
flowchart LR
A[value text] --> B[parse]
B --> C[target number]
C --> D[settle]
D --> E[shown]
E --> F[CountingText]
```

## Animating and parsing
Lines: 47-88
The private settle method reads the duration in milliseconds, default 1500, and converts it to seconds. If the user asked for reduced motion, or the duration is zero, shown jumps to the target. Otherwise withAnimation with an ease-out curve sets shown, and SwiftUI interpolates through animatableData.

The text method formats a value: for currency, percent or number it rounds to an integer and calls AtomKit.formatted, a helper defined elsewhere, and otherwise it uses String(format:) with the parsed decimal count. It adds the prop prefix and suffix around the parsed ones. The parse method returns a labelled tuple. It builds a Set of digit characters, finds the first digit or minus sign with firstIndex, then scans forward with a while loop on String indices, accepting one dot that is followed by a digit. It then slices the string into prefix, number and suffix and computes decimals from the text after the dot. Swift strings use their own index type, not integers, so the code moves with index(after:).

```mermaid
stateDiagram-v2
[*] --> Zero
Zero --> Counting : appear
Counting --> Settled : duration ends
Settled --> Counting : target changes
```

## The renderer entry point
Lines: 90-97
AnimatedCounterRenderer is a ViewBuilder function that wraps the molecule in AnyView. It has the same signature as every renderer in this folder, so a registry elsewhere can call it by pattern name.
