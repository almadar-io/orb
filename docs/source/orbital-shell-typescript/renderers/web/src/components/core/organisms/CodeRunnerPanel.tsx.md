## What this file is for
Lines: 1-28
CodeRunnerPanel is an editable code block with Run and Reset buttons and a terminal style output pane. The key design point is in the header: running code is the program's job. The panel only emits a declared run event, and the program sends the result back through the output, running and error props. The contract lists UI runEvent with the code, language and an optional run id, UI resetEvent, and UI COPY_CODE.

It imports icons from lucide-react, layout primitives, CodeBlock from the sibling markdown molecules, and the event bus and translation hooks.

## Types
Lines: 30-63
CodeSimulationOutput holds stdout, stderr, an exit code, and an array of test results each with an input, an expected and actual output and a passed flag. CodeRunnerPanelProps extends the React aria attributes without the A11yProps keys, and A11yProps. Props are the code, a language, a runnable flag, the run and reset event names typed with EventEmit, a run id, the output, a running flag, and an error message. Output and error may be null, which means nothing yet.

## State and handlers
Lines: 65-102
The component renames the code prop to initialCode and keeps the current text in state, so the user can edit it. It also keeps a copied flag. Defaults give runEvent as RUN_CODE and empty values for the result props.

handleRun emits UI plus the run event with the code, language and run id. handleReset restores the initial code and, only when a reset event was declared, emits it. handleCopy writes to the clipboard and emits COPY_CODE with a success flag in both outcomes, using try and catch. Each handler is wrapped in useCallback with its dependencies listed, which keeps its identity stable between renders.

```mermaid
sequenceDiagram
User->>Panel: click Run
Panel->>EventBus: UI runEvent code
EventBus->>Program: run request
Program->>Panel: output and running props
```

## Read only and runnable rendering
Lines: 104-163
When the panel is not runnable it returns just a CodeBlock inside a Box. The language prop is cast with Parameters of typeof CodeBlock, a way to take a type from a function signature. When runnable, the CodeBlock is given the editable flag and an onChange that updates state. A comment notes that the editable block sizes itself with height 100 percent, so the parent has a fixed height of 360 pixels. A toolbar with Copy, Reset and Run buttons floats over the block and is revealed on hover or keyboard focus inside, using group-hover and focus-within classes. Reset is disabled while running, and the Run button shows a loading state.

## The output pane
Lines: 165-248
hasOutput is true when either the output or the error is not null. The pane has a header with a terminal icon, a title and an exit code badge, coloured by whether the code is zero. The body shows the error alone if there is one. Otherwise it shows stdout, stderr, a no output note when both are empty, and then a list of test results. Each result shows a pass or fail icon and the input, expected and actual values through translation keys with parameters.

The panel gets a displayName. Lesson style content that contains a runnable code segment is the likely user, but this file does not name its callers.
