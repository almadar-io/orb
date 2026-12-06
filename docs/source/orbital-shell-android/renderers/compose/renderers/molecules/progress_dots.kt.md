## What this file is for
Lines: 1-42
This file defines ProgressDotsRenderer, a row of small dots that shows progress through a number of steps, with the current one larger and colored. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent, though it emits no events.

The function reads the theme palette, the step count and the current index. The dot size is based on the default icon size from LocalAlmadarIconography, a CompositionLocal. Two when expressions turn the size prop into scale factors: rest for inactive dots and active for the current one, each with sm, lg and default branches. The scale values are plain floats multiplied by a Dp size, which Kotlin allows with operator overloading on Dp.

The Row carries an accessibility label, either the one given or a computed Step n of m, built by string concatenation with current plus one. A for loop over the range from zero until count draws one Box per step. The size is the active or rest scale, the background is primary for the current dot and muted otherwise, with a large rounded shape, and each dot is marked with verificationContainer so tests can find it by index.

```mermaid
flowchart LR
A[count] --> B[for loop]
C[currentIndex] --> B
B --> D[Box per dot]
```

The shell's renderer registry maps the progress dots pattern to this function, and wizards and carousels use it to show position.
