## What this file is for
Lines: 1-29
This file defines OptionConstraintGroupRenderer, a group of choices where a constraint says how many may be picked, such as exactly one, at least two or up to three. It fits things like product options. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent.

The function reads a group id, the options, and a constraint object with a type, a required flag, and min and max counts. Each read uses the safe call operator with the Elvis operator, so a missing constraint behaves as a single choice that is not required. single is true when the type is single. The selected ids come from almadarStrings and become state: var selected by remember(incoming) mutableStateOf(incoming), a list of strings.

```mermaid
flowchart LR
A[constraint] --> B[single or multi]
A --> C[min and max]
B --> D[hint and error]
C --> D
```

## Hint, error and picking
Lines: 30-52
hint is a chain of if and else expressions producing text such as Required, pick 1, Pick exactly 2 or Pick 2-4. error is another chain that compares selected with the constraint and returns a message such as Pick at least 1 more or Remove 1 options, or an empty string when the choice is valid. Because the messages are computed from state during each composition, they update as the user picks.

pick is a lambda taking an id and a checked flag. For a single constraint, checking selects only that id and unchecking clears it. For a multiple constraint, checking appends the id with the plus operator unless it is already there, and unchecking filters it out. The new list is stored and sent through onEvent as a JSON array in the change event envelope.

## Drawing the options
Lines: 53-84
A header Row shows the title and the hint, colored as error when a single required choice is needed. For each option, a Row is marked with verificationContainer for tests. A single group uses AlmadarRadio and a multiple group uses AlmadarCheckbox, which is local when there is no change event. An option can show a price delta, formatted with a sign and two decimals, and an Out of stock badge, and out of stock options are disabled. Any error text appears at the end.

```mermaid
stateDiagram-v2
[*] --> Unselected
Unselected --> Valid : pick within limits
Valid --> Invalid : exceeds max
Invalid --> Valid : remove
```

The renderer registry of the shell maps the option constraint group pattern to this function.
