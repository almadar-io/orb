## What this file is for
Lines: 1-30
This file defines CodeRunnerPanelRenderer, an organism-tier Compose renderer that shows code and, when asked, lets the user edit it, run it and see the output. It has the usual props, Modifier and onEvent signature. It reads the language, default text. If the runnable flag is off, it delegates to CodeBlockRenderer, defined elsewhere, using props.merging to add code and language to the props. That early branch keeps read only code simple.

## Runnable state and events
Lines: 31-53
In the runnable branch the code reads the palette, geometry and a container shape. The editable text is a MutableState created with remember, passed to the code block so edits are shared. copied is also remember state. The clipboard manager comes from LocalClipboardManager. copyAction is a lambda typed as a function from a string and an optional JSON to Unit; it puts the code in the clipboard, sets copied and sends COPY_CODE with the language and a success flag.

The run, reset, runId, running, error and output props are read next. blockProps is a JSON description for the inner code block: editable, a language badge, no built in copy button and a maximum height.

```mermaid
flowchart LR
A[props code] --> B[code state]
B --> C[AlmadarCodeBlock]
B --> D[Run event payload]
```

## Toolbar over the code
Lines: 54-97
A Box overlays a toolbar Row at the top right of AlmadarCodeBlock. After copying, the copy button turns into a green check that can still be clicked. A reset button either sends the reset event after restoring the initial code, or, when no reset event is declared, only restores it locally through AlmadarLocalButton. The Run button sends the run event with the current code, language and runId, and shows a loading state and a rotating icon while running.

```mermaid
sequenceDiagram
User->>Run button: tap
Run button->>onEvent: RUN_CODE with code
Runtime->>Panel: new props with output
```

## Output panel
Lines: 98-148
When an output object or an error exists, a dark panel appears below. Its header shows a terminal glyph, the word Output and a badge with the exit code, success for zero and danger otherwise. The body shows the error in the error colour, or stdout, stderr and a italic No output notice. Test results, read from testResults, are listed with a passed or failed glyph and the input, expected and actual values, using string templates.

The shell resolves this renderer by pattern name, and the runtime provides output through props after handling the run event. AlmadarCodeBlock and parseCssLength are defined elsewhere.
