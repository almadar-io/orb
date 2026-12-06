## What this file is for
Lines: 1-14

Despite its file name, this ESLint rule prefers declarative event props over callback props on shell-web components in templates and organisms. It imports isTemplateFile, isStoryFile and isOrganism from the helpers module, defined elsewhere.

CALLBACK_TO_DECLARATIVE is an object that maps five callback names to their declarative equivalents: onClick to action, onClose to closeEvent, onDismiss to dismissEvent, onRetry to retryEvent and onSubmit to submitEvent. The declarative names carry an event string that the event bus handles, which is how the closed circuit design avoids passing functions.

## Rule metadata
Lines: 16-28

The meta declares a suggestion rule, with a description and one message, preferDeclarative, using declarative and callback placeholders. The schema is empty.

```mermaid
flowchart LR
A[CALLBACK_TO_DECLARATIVE] --> B[JSXAttribute visitor]
```

## Scoping
Lines: 30-37

create reads the filename. It returns an empty visitor unless the file is a template or an organism, and returns an empty visitor for story files, because stories use callbacks for testing.

## The attribute visitor
Lines: 39-64

The JSXAttribute visitor requires the name node to be a JSXIdentifier, reads its name and looks it up in the map. If there is no entry it returns. It then reports only when the value is an expression container holding an arrow function or a function expression. A string value, such as an event name, passes. This distinction is why the check inspects the value type, not just the name. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[JSX attribute] --> B[name in map]
B --> C[value is function]
C --> D[preferDeclarative]
```
