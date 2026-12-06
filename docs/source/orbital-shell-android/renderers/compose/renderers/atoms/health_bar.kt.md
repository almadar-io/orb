## What this file is for
Lines: 1-22
health_bar.kt defines HealthBarRenderer, the Compose function for the health-bar pattern: a game style meter that can show hearts, a bar, a level plus progress row or a plain number. It is in generated.patterns.core under atoms. Imports add animation core, clip and FontWeight. The signature is the shared renderer one.

## Values and animation
Lines: 23-39
The function reads the palette, the current value (default 3), the maximum (default 5), the format (default hearts) and the size. fraction is the current value over the maximum, clamped between zero and one with coerceIn, and zero when the maximum is not positive, which avoids a division by zero.

animateFloatAsState animates a float toward fraction. The duration is the theme's normal duration when animated is true and zero otherwise, so a host can turn animation off with one flag. The by keyword turns the returned State into a plain value.

summary is the text current slash maximum, used for accessibility. The bar height comes from a spacing token chosen by size. fillColor is green above two thirds, a warning color above one third and an error color below, using chained if and else expressions. label adds an optional suffix to the same text.

```mermaid
flowchart LR
A[current and max] --> B[fraction]
B --> C[shownFraction]
B --> D[fillColor]
```

## The four formats
Lines: 40-86
A when expression on the format chooses the drawing. bar draws a LinearProgressIndicator with a progress lambda reading shownFraction, a clipped large shape, the fill color and the muted track. progress draws a Row with an optional level badge, which appears when a level key exists in the props, and a weighted column holding an accent colored bar and an optional label line.

numeric draws the summary as Text using the theme's numeric style in bold. The else branch draws hearts: a for loop over zero until the maximum, with coerceAtLeast to guard a negative number, draws a heart icon per step, red when the index is below the current value and muted otherwise, sized by a when on size.

Because each branch is an expression the when returns Unit, but only one runs.

```mermaid
stateDiagram-v2
[*] --> Hearts
Hearts --> Bar : format bar
Hearts --> Progress : format progress
Hearts --> Numeric : format numeric
```

The registry maps health-bar here, and game HUD patterns elsewhere compose it through RenderChild.
