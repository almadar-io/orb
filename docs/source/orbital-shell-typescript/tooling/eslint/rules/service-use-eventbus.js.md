## What this file is for
Lines: 1-39

This ESLint rule encourages cross-module communication through the EventBus instead of direct function calls into service modules. It is a suggestion in the Almadar Services category. It uses the Node path module.

The meta defines three messages: directCall, directImport and useEventBus, the last of which is declared but not used in this file. The schema allows an options object with servicePaths, an array of strings defaulting to src/services/ and src/lib/, and allowSameDirectory, a boolean defaulting to true.

## Setup
Lines: 41-50

create reads the options. servicePaths falls back to the default array, and allowSameDirectory is true unless the option is exactly false. It computes the current directory with path.dirname. A Map called serviceImports is created in the closure; it records local names that were imported from service paths, along with the source and the imported name. Closure state lets the import visitor feed the call visitor.

```mermaid
flowchart LR
A[ImportDeclaration] --> B[serviceImports map]
B --> C[CallExpression]
C --> D[directCall]
```

## The import visitor
Lines: 52-101

For each import, the visitor decides if the source is a service import: it includes one of the service paths or the text /services/. Non service imports return. If allowSameDirectory is on, the import directory is computed with path.resolve from the current directory and compared to the current directory, and same directory imports are skipped.

Then each specifier is recorded under its local name. A named import records the imported name, a default import records default, and a namespace import records a star. Finally, a source that includes /services/ and does not start with a dot is reported as directImport, which catches package style imports of service modules.

## The call visitor
Lines: 103-141

For a call whose callee is an Identifier, the rule looks up the name in the map. If the recorded source includes /services/, it reports directCall with the function name and module. For a call on a member expression whose object is an identifier, such as Service.method, it does the same lookup on the object name and builds the label from the object and the method name, reading the property name or its literal value. This handles the namespace and default import cases.

Calls to imports from the lib path are tracked but not reported, because only sources containing /services/ trigger reports. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[call on imported name] --> B[source has services]
B --> C[directCall]
```
