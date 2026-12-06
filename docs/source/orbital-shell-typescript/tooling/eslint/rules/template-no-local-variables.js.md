## What this file is for
Lines: 1-17

This ESLint rule forbids local variable declarations inside the body of a template component. A template is flattened into data, and local variables cannot survive that step, so authors should read entity fields directly or move logic to an organism. The rule is in the Almadar Templates category and imports isTemplateFile from the helpers module, defined elsewhere.

The meta declares a problem rule with one message, noLocalVar, that names the variable and shows the entity.name alternative.

## Tracking the template function
Lines: 19-51

create returns an empty visitor for non-template files. It keeps a counter, templateFunctionDepth, in the closure, which is nonzero while the visitor is inside a template component. A counter works better than a flag because functions can nest.

The helper isExportedComponent decides whether an arrow function is the template component. It looks at the parent node. It returns true if the parent is an export named declaration, if the parent is a variable declarator three levels below an export, or if the parent is a variable declarator whose identifier name ends with Template. Parent links are how a visitor learns the context of a node.

```mermaid
stateDiagram-v2
[*] --> Outside
Outside --> Inside : enter template function
Inside --> Outside : exit template function
```

## Enter and exit visitors
Lines: 53-74

Four visitors keep the counter. FunctionDeclaration increments the depth when the function name ends with Template, and the visitor named with the exit suffix decrements it. The arrow function visitors do the same when isExportedComponent is true. ESLint calls the plain visitor on entering a node and the colon exit visitor on leaving it, which is what makes the counter balanced.

## The declaration visitor
Lines: 76-112

The VariableDeclaration visitor returns when the depth is not positive. For each declarator it first allows prop destructuring: an object pattern whose initializer is an identifier is accepted when every destructured key is in a Set of known template props: entity, className, scale, animationSpeed and unitScale. The code gets the keys by filtering the properties and mapping them to names, then uses every.

Otherwise it builds a display name: the identifier name, the text {...} for an object pattern, the text [...] for an array pattern, or the word variable. It reports on the declarator. The module exports the rule, and the plugin index, defined elsewhere, registers it.

```mermaid
flowchart LR
A[declaration in template] --> B[prop destructuring]
B -->|known keys| C[allowed]
B -->|otherwise| D[noLocalVar]
```
