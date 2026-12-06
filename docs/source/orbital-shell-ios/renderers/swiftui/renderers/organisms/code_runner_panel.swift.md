## What this file is for
Lines: 1-33
This file draws the code runner panel organism for the iOS shell's SwiftUI renderers: an editable code block with Copy, Reset and Run buttons, and an output pane showing stdout, stderr, test results and the exit code. The tier comment says organisms are List, Form or ScrollView fragments.

CodeRunnerPanelOrganismView is a View struct holding props, an optional modifier view, onEvent and the theme from the environment. Two State values keep local data: code, the text being edited, and copied, a flag for the Copy button. A custom init seeds code from the code prop through the underscore-named State storage.

Computed properties read language (default text), runEvent (default RUN_CODE), resetEvent, runId, running, the error text and the output dictionary. The helper button wraps ButtonRenderer and takes a closure parameter marked escaping, because the button keeps the handler after the call returns.

## Toolbar and editor
Lines: 35-84
The toolbar property builds an HStack of three buttons. Copy writes the code to UIPasteboard, sets copied to true and sends COPY_CODE with the language and a success flag. The tint is changed through a custom environment key, atomButtonTint, which is green when copied. Reset restores the code from props, and sends the reset event only when one is declared; otherwise the button is local. Run sends the run event with the current code, language and run id, and shows a loading label while running.

The editor puts a CodeBlockMoleculeView in a ZStack with the toolbar at the top trailing corner. The code text is passed as a binding with the dollar sign, so edits in the child update the State here. The frame height comes from AtomKit.length of 22.5rem, a helper defined elsewhere.

```mermaid
flowchart LR
A[Toolbar] --> B[Copy]
A --> C[Reset]
A --> D[Run]
D --> E[onEvent]
```

## Output rendering
Lines: 86-147
line draws monospaced text, with an optional italic flag that has a default value of false. testRow draws one test result with a check or cross icon and lines for input, expected and actual values, using string interpolation.

results is a ViewBuilder property. An error shows alone. Otherwise it shows stdout, stderr or an italic No output, then a divider and a list of test rows when tests exist. pane builds the Output header with a terminal icon and an Exit badge, success for exit code zero and danger otherwise, followed by the results on a foreground coloured background with a rounded border.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Running : run
Running --> Output : output arrives
Running --> Failed : error text
Output --> Editing : edit
```

## Body and entry point
Lines: 149-170
body is a ViewBuilder. When the runnable prop is true it shows the editor and, if output or an error exists, the pane. Otherwise it falls back to a read-only CodeBlockRenderer, passing merged props produced by the merging method of AnyCodable.

CodeRunnerPanelRenderer is a ViewBuilder function returning AnyView, the type-erased wrapper that lets a registry defined elsewhere hold every renderer under one signature of props, modifier and onEvent.
