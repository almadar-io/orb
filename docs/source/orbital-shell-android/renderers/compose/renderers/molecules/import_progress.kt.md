## What this file is for
Lines: 1-34
This file defines ImportProgressRenderer, a step indicator for a data import that moves through fetching, mapping, reviewing and committing. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads the current step, and a pipeline list of the four ordered steps. defaults maps each step key to a label, and labels may override them. label is a lambda that looks up the override with takeIf to ignore empty strings, then the default, then the key itself, using the Elvis operator. finished is true for done or failed, and current is the pipeline index of the step, or the pipeline size when finished so every step counts as complete. A rule composable lambda draws a short hairline between steps.

```mermaid
stateDiagram-v2
[*] --> fetching
fetching --> mapping
mapping --> reviewing
reviewing --> committing
committing --> done
```

## Drawing the steps and counts
Lines: 35-62
A Row that scrolls horizontally shows each step. For each index, complete means before the current one, and active means equal to it. The glyph is a check when complete, a loader when active and a circle otherwise, with matching colors, and the label is highlighted when active. If the import is finished, one more entry shows a check or an x with the terminal label.

If a counts object exists, a Row of badges shows staged, committed and failed counts, each only when the key is present. String templates such as dollar sign and braces insert the integer values into the text.

```mermaid
flowchart LR
A[step] --> B[current index]
B --> C[glyph and color]
D[counts] --> E[badges]
```

The renderer registry of the shell maps the import progress pattern to this function.
