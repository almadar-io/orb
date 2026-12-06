## What this file is for
Lines: 1-18
This file renders the code-runner-panel pattern, a code block with run, reset and copy buttons and a pane that shows the program output. The doc comment says it mirrors CodeRunnerPanel.tsx, uses English text, and shows the code read only, because the code-block body has no editor in this renderer. It borrows field, plain_text_of, render_pattern and typography from the agent_activity_row module.

CodeRunnerPanelRenderer is a unit struct with a NAME constant. The panel does not run code itself. It sends an event, and the program decides what runs the code.

```mermaid
flowchart LR
A[props] --> B[code-block]
A --> C[buttons]
A --> D[output pane]
D --> E[test rows]
```

## Test rows
Lines: 19-59
test_row takes an index, one test result, the registry and the view. It reads a passed flag, builds a title such as Test 1: passed, and defines a closure named line that renders one small text line. The closure captures the registry and the view by reference. It then returns an rsx with an icon that is a check or a cross, the title in a color that matches the result, and three lines for the input, the expected output and the actual output. plain_text_of turns a Value into plain text.

## The renderer entry
Lines: 60-95
The impl of DioxusPatternRenderer names the pattern. In render, the code, language and class are read. block is a closure that takes extra fields, adds them to the language and code, and renders a code-block spec. If runnable is false, the function returns early with just the code block. This shows how a closure can be reused for two different layouts.

The runnable case reads the run event, which defaults to RUN_CODE, an optional reset event, a run id, the running flag, and the output and error. A filter keeps output only if it is an object and the error only if it is a string.

## Buttons
Lines: 96-158
The copy button is a ghost icon button. The reset button is disabled while running, and carries the reset event and the run id when one is configured. The run button shows a play icon or a spinning icon and a label that changes with running. Its action is the run event and its payload holds the code, the language and the run id, so the program gets everything it needs to run the code.

```mermaid
sequenceDiagram
participant U as User
participant B as run button
participant S as sink
U->>B: click
B->>S: runEvent with code and language
```

## The output pane
Lines: 159-207
output_pane is built with the bool then method, so it exists only if there is output or an error. It reads the exit code, standard output, standard error and the test results, each with a default empty value through unwrap_or_default. The body is an if else: an error text, or an rsx fragment with the output, the error output, a no output message when both are empty, and the list of test rows. A header shows a terminal icon, the title and a badge with the exit code, success for zero and danger otherwise.

## The tree and use
Lines: 208-228
The final rsx puts the code block in a fixed height box, with the button group placed on top at the corner and shown on hover or focus. The output pane follows. The registry maps code-runner-panel to this renderer. The code-block, button, badge and icon renderers it composes are defined in other files.
