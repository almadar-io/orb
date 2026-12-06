## What this file is for
Lines: 1-38
This file defines QuizBlockRenderer, a flash card style question that shows or hides its answer. It is a molecule in the Android shell, with the usual signature of props, modifier and onEvent, although it never calls onEvent because the toggle is local.

The state is one value: var revealed by remember mutableStateOf(false). The by keyword delegates the property to the state object, so assigning to revealed triggers a redraw. The function reads density tokens from LocalAlmadarDensity, a CompositionLocal.

The UI is an AlmadarPanel holding a Column. The first Row shows a help icon and the question text, weighted so long questions wrap. When revealed is true, a divider and the answer text are shown. The if statement in a Compose body simply decides what to emit, so the answer is absent from the tree when hidden.

The last element is an AlmadarLocalButton, a button whose click only runs a local lambda, here flipping revealed. Its label and icon depend on the state: Hide answer with a chevron up, or Show answer with a chevron down. Because the button is local, the quiz works without any kernel event, and the program only supplies the question and answer text.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealed : Show answer
Revealed --> Hidden : Hide answer
```

The shell's renderer registry maps the quiz block pattern to this function, and lesson pages place instances of it between paragraphs.
