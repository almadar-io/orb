## What this test file is for
Lines: 1-19
This vitest file tests the hover module. It imports callHeadAt, hoverFor and parseSignatures. A constant SIGNATURES is built by serializing a sample answer with JSON.stringify and parsing it through parseSignatures. The sample describes one operator, array/groupBy, with a description, arity limits, two parameters whose types use nested kinds such as array, var, union, keyOf and fn, a return type and an example.

## The hover cases
Lines: 20-48
The describe block is labelled with a gap code, G-SYNTAX-003, for hover on an operator head. The text is a set call containing array/groupBy. The first test puts the cursor inside the operator name and expects markdown contents. It checks that the value holds the bold name with the arity, the parameter lines with their rendered types such as T[] and keyOf T union a function type, and that the range covers exactly the operator name.

Two controls follow. An argument that is only a name is not a call head, so callHeadAt returns undefined and hoverFor returns nothing. A head that names no operator shows nothing either, which the test gets by placing the cursor on the set keyword. The last test shows that a signatures answer without an operators key is refused with a throw. Controls like these show that the feature never guesses. The module under test is defined in hover.ts in the same folder.
