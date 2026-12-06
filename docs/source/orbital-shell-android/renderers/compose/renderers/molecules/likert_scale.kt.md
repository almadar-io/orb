## What this file is for
Lines: 1-36
This file defines LikertScaleRenderer, a survey question with a five point agreement scale shown as radio buttons or as buttons. It is a molecule in the Android shell with the usual signature of props, modifier and onEvent. The OptIn annotation acknowledges the experimental FlowRow layout used below.

The function starts with five default labels. If the program declares no options, the code pairs a number from one to five with each label using mapIndexed and the to infix function, which builds a Pair. Otherwise it maps each declared object to its value and label. The type List of Pair of JsonElement and String is written out so the two branches must agree.

The selected value is local state: var selected by remember(incoming) mutableStateOf(incoming), reset whenever the value from props changes. pick is a lambda that stores the new choice and, when a changeEvent name is set, calls onEvent with an envelope holding the chosen value.

```mermaid
flowchart LR
A[options] --> B[pick]
B --> C[selected state]
B --> D[onEvent]
```

## Layout and choices
Lines: 37-55
A Column marked selectableGroup tells accessibility services the options are one choice group. It shows the question text, then a FlowRow of the options, destructured from each pair. With the buttons variant each option is an AlmadarButton, primary when selected and secondary otherwise, with weight 1 so buttons share the row. A button with no change event is marked local. Otherwise each is an AlmadarRadio that is checked when its text equals selected.

```mermaid
stateDiagram-v2
[*] --> Unanswered
Unanswered --> Selected : pick
Selected --> Selected : pick other
```

The renderer registry of the shell maps the likert scale pattern to this function.
