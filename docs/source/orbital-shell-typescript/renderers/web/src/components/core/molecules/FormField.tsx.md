## What this file is for
Lines: 1-28

FormField is a small React molecule in the web renderer of the TypeScript shell. It wraps one form control with a label, an optional hint and an optional error message, and wires the accessibility attributes between them. The header says it is composed from the Label and Typography atoms.

FieldChildProps is a private interface that lists the three props the wrapper reads from and writes to a child: id, aria-describedby and aria-invalid. FormFieldProps extends A11yProps with a required label, a required flag, an error, a hint, a className and children typed React.ReactNode.

## Finding the field and its ids
Lines: 29-51

The component destructures its props and calls React.useId for a generated id that is stable across renders and unique on the page. It then decides whether the children are one single element. React.Children.count counts the children, and React.isValidElement is called with a type argument, FieldChildProps. isValidElement is a type guard, which means that in the true branch the compiler treats the value as a React element whose props have that shape. If not, field is null.

The field id is the child's own id when it has one, with the generated id as the fallback, using the nullish coalescing operator. The hint and error ids are built by adding a suffix to a base id. The describedBy string joins the child's own aria-describedby with the error id when there is an error, or the hint id when there is only a hint. It builds an array, filters out falsy values with filter of Boolean, joins with a space, and falls back to undefined if the result is empty.

```mermaid
flowchart LR
A[Children] --> B[Single element check]
B --> C[Field id]
C --> D[Hint id and error id]
D --> E[describedBy string]
```

## Rendering
Lines: 52-77

The returned tree is a VStack with a Label that points at the field id through htmlFor. If there is one field child, the code clones it with React.cloneElement and sets the id, aria-describedby and aria-invalid props. The invalid flag is true when there is an error and otherwise keeps whatever the child had. cloneElement copies an element and overrides props, which is how a wrapper can add accessibility attributes without the caller writing them. With several children or none valid, the children are rendered unchanged.

The error text is shown with the error id and a data-field-error attribute, and the hint is shown only when there is no error, so the two never appear together.

The file does not start with a use client directive. Forms in the renderer wrap their inputs with FormField. The Label, Typography and VStack atoms are defined in the renderer core.

```mermaid
stateDiagram-v2
Idle --> Hint : hint set
Idle --> Error : error set
Hint --> Error : error set
Error --> Hint : error cleared
```
