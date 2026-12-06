## What this file is for
Lines: 1-11
This file lays out an S-expression, the tree form of a .lolo expression, as a circuit that reads from left to right. Sources and constants sit on the left, each call is a component whose inputs are its arguments, and the root's output is on the right. The header says node paths match those of evaluateTraced, so a trace step names a drawn node directly. It is part of the AVL diagram code in the web renderer's lib folder.

Imports bring isBinding and several types from core, and operatorVisualForm with its OperatorVisualForm type from the std registry. CircuitForm is that visual form or the string unknown, a union that adds one case.

## Node and circuit types
Lines: 13-44
CircuitNode has a key, a path, a kind among call, binding, literal, object and array, a label, a form, the expression, child nodes, wire labels for the lines into a scope and the geometry: x, y, w, h and the band top and bottom. The band is the vertical strip a subtree uses. Circuit holds the root and the total size. Five constants set the character width, row height, horizontal and vertical gaps and padding. keyOf joins a path with dots to make a string key.

## Building the tree
Lines: 46-88
leafLabel makes text for a leaf: a binding as is, other strings quoted with JSON.stringify, null, numbers and booleans as strings, and placeholders for arrays and objects.

build turns an expression and its path into a node. A base object carries shared fields. If the expression is an array whose first element is a string, it is a call: the operator is the first element and the rest are arguments. The form comes from operatorVisualForm, falling back to unknown with the nullish operator. A scope form such as let treats the first argument as binding pairs and builds a child for each value at a path that matches the evaluator's, with the binding names as wire labels. A template form, a lambda, uses the parameter list in the label. Other calls build a child per argument. A plain array becomes an array node, an object becomes an object node with keys as labels, and anything else is a binding or a literal leaf. The function is recursive, so it follows the tree.

## Sizing and placing
Lines: 90-166
size computes each node's width and height after its children, since it calls itself on children first. Leaves get a width from the label length times the character width and a height of 28. Calls use a switch on the form: series and parallel, conveyor, ladder and actuator each have their own minimums, and the default case covers the rest. Shapes depend on how many input ports the node has.

place positions a subtree whose band starts at a given top and whose right edge is given. Children go to the left by a gap, stacked downward with a gap between bands. The node's own band is the larger of the children's span and its height, and it is centered in it. It returns the band height. subtreeWidth adds up widths along the widest chain. shift moves a whole subtree. buildCircuit ties them together: build, size, measure, place, shift by padding, and return the root with padded dimensions. portY gives the y position of the input port for child i, spread evenly.

```mermaid
flowchart LR
A[build] --> B[size]
B --> C[place]
C --> D[shift]
D --> E[Circuit]
```

## Playing a trace
Lines: 174-227
NodeStatus is a union of five states and NodeState holds a status, optional value and error, and a list of results, one per lambda iteration. circuitState replays an evaluation trace up to a cursor. A local get helper creates a node state on first use. For each step it looks at the kind: enter sets active, skip sets skipped, and exit sets error or done and stores the value, pushing a null when the value is undefined. It returns a Map from key to state.

activeStack replays the same steps to get the keys of nodes still running, outermost first, pushing on enter and removing the last matching entry on exit with lastIndexOf and splice. Diagram components elsewhere call buildCircuit once and these functions as a user steps through a trace.
