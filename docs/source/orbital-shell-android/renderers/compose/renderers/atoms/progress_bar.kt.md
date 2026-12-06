## What this file is for
Lines: 1-26
progress_bar.kt defines ProgressBarRenderer, the Compose function for the progress-bar pattern. It draws progress as a linear bar, a circular ring or a row of steps. It is in generated.patterns.core under atoms. Imports add background, border, FontWeight and the semantics types ProgressBarRangeInfo and progressBarRangeInfo for accessibility. The signature is the shared one.

AtomKit.kt calls this renderer through AlmadarProgress.

## Values
Lines: 27-38
The function reads the palette, the maximum (default 100, forced to at least 1 with coerceAtLeast so there is no division by zero) and the value. fraction is the value over the maximum, clamped with coerceIn to the range zero to one. percentText turns it into a whole number followed by a percent sign. label, a showPercent flag that accepts either showPercentage or showLabel, the color or variant, the size and the accessibility text are read next. The tone comes from almadarTone, with the name default mapped to primary through a let block.

barHeight is a spacing token chosen by a when on size, track is the muted color, and bar is the standard border width.

## The circular and stepped types
Lines: 39-75
A when on progressType chooses the drawing. circular draws a CircularProgressIndicator whose progress is passed as a lambda returning fraction, sized as a multiple of the default icon size, colored with the tone and stroked with the bar height. A Box centers an optional percent label over it.

stepped reads a step count (default 5, at least 1) and rounds fraction times steps with Math.round to decide how many are filled. A Row spaces equal weighted boxes: each is filled with the tone when its index is below the filled count and the track color otherwise, with square corners and a border. A label row below shows the label in bold and, when asked, the percent.

```mermaid
flowchart LR
A[value and max] --> B[fraction]
B --> C[Circular]
B --> D[Stepped]
B --> E[Linear]
```

## The linear type
Lines: 76-97
The else branch is the linear bar. A Column lays out an optional label and percent row above the bar. The bar is a Box with a track background and border and a semantics block that sets progressBarRangeInfo to ProgressBarRangeInfo with the fraction and the range zero to one, which lets screen readers announce the value. Inside it, a child Box fills the height and a share of the width given by fillMaxWidth(fraction), painted in the tone color.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Partial : value grows
Partial --> Full : value reaches max
```

The registry maps progress-bar here, and health-bar and other patterns draw similar bars but keep their own code.
