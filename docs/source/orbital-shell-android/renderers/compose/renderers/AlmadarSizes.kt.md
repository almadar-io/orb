## What this file is for
Lines: 1-10

This Kotlin file is a table of fixed widths for the Android shell's Compose renderers, in the package generated.patterns.core. The comment on line 6 explains where the numbers come from: the Tailwind maxWidth, width and minWidth scales, resolved from the tailwind preset of the web UI library, with each rem value multiplied by 16 to give dp or pt, and px values kept as they are. So a width class used on the web has a native twin with the same size.

The comment on lines 7 to 9 says what is left out. Only static length entries are emitted. Keywords such as none, full, min, max, fit, prose, screen and auto are not lengths, nor are percentages or var entries. In particular, full means no cap, and it is expressed where it is used, with Dp.Infinity on Android or .infinity on Apple platforms, and never as a member of this object. This is a design choice: a table of lengths holds only lengths.

The imports are Dp and the dp extension. Line 10 declares AlmadarSizes as an object, Kotlin's singleton, so each size is read as AlmadarSizes.maxW64 without creating an instance.

```mermaid
flowchart LR
A[Tailwind preset] --> B[AlmadarSizes]
B --> C[maxW values]
B --> D[w values]
B --> E[minW values]
```

## Maximum widths
Lines: 11-48

The first group is the maxW family, each a val of type Dp. The names are built from the Tailwind class: maxW14 is 56 dp, maxW16 is 64 dp, and so on up to maxW96 at 384 dp, which follow the Tailwind spacing steps where one unit is 4 dp. A name with an underscore, like maxW0_5, stands for a half step, since a dot is not legal in an identifier, and maxWPx is 1 dp.

Then the named size classes appear. maxWXs is 320 dp, maxWSm 384, maxWMd 448, maxWLg 512, maxWXl 576, maxW2xl 672, and so on up to maxW7xl at 1280 dp. The last five, maxWScreenSm to maxWScreen2xl, repeat the breakpoint widths 640, 768, 1024, 1280 and 1536 dp, which are the same numbers as in AlmadarBreakpoints.

## Widths and minimum widths
Lines: 49-97

The w family repeats the numeric steps of the scale for the width class: w14 to w96, wPx and the half steps, with the same dp values as the maxW family. The named size classes are not repeated here, because the preset gives no static width for them.

The minW family follows, again with the numeric steps and the half steps. At the end four modal specific entries appear, minWModalSm at 400 dp, minWModalMd at 520, minWModalLg at 600 and minWModalXl at 700, which are minimum widths for dialogs.

```mermaid
classDiagram
class AlmadarSizes
class Dp
AlmadarSizes --> Dp : maxW values
AlmadarSizes --> Dp : w values
AlmadarSizes --> Dp : minW values
```

All values are plain constants with no logic. The rest of the shell reads these members when a renderer needs the native size for a width class; the code that picks a member is defined elsewhere, and this file is only data produced by the generator.
