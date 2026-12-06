## What this file is for
Lines: 1-47

This file defines AvlCircuit, a component that draws a Lisp S-expression, the form of a guard or an effect in an Orbital program, as an electrical circuit. When it is also given an evaluation trace, it shows the expression running: values travel on wires, and and or become chains of switches that break where a condition fails. It lives in the avl molecules folder of the web renderer.

The imports show where the pieces come from. The core package supplies formatSExpr and the types EvalTrace, RuntimeValue and SExpr. The std package registry supplies getStdOperatorMeta. The renderer core supplies Box, Typography, useTranslate and useMediaQuery. Layout work comes from lib/avl-circuit-layout, which provides buildCircuit, circuitState, activeStack, portY and the types CircuitNode and NodeState. Colors and fonts come from lib/avl-theme. A path helper comes from lib/avl-elk-layout. All of those are defined elsewhere.

AvlCircuitProps has the expression, an optional trace, an optional cursor for the last step to show, a title, a showCode flag and a className. MIN_SCALE, MAX_SCALE and IDLE are constants; IDLE is a node state that says idle with no results.

## Small helpers
Lines: 48-66

truthy takes a RuntimeValue or undefined and returns false for undefined, null, false, zero and the empty string, which is the language's notion of false for a switch.

fmt turns a value into short text. It uses early returns: undefined gives an empty string, scalars give a JSON string for strings and String otherwise, arrays of up to four scalars print inside brackets by recursing through map, longer arrays print their length, and objects print their keys if there are three or fewer, otherwise their count. The typeof checks narrow the union type step by step, which is how TypeScript narrowing works.

opColor looks up operator metadata in the std registry and returns the category color, or a quiet ink color when the operator is unknown.

## State computed from the trace
Lines: 67-109

AvlCircuit is a React.FC. It gets translation through useTranslate, a reduced motion flag through useMediaQuery, a ref to the host element, and the host width from a custom hook. useMemo caches expensive work between renders as long as the dependency list is unchanged. The circuit is built from expr. The cursor position at is clamped to the last step of the trace, or minus one without a trace. The states map comes from circuitState, and the active call stack from activeStack.

Two more memos walk the tree with a recursive closure: nodes maps a key to every node, and parents maps each child key to its parent. stateOf looks up a node's state, defaulting to IDLE, and turns a skipped status into idle unless the parent form is series, parallel or branch, because a never evaluated argument only means something under a short circuiting parent. The scale clamps the host width ratio between the two limits.

The narration is an immediately invoked function expression. It looks at the current step and its kind and returns a translated sentence for enter, skip, iter, error or return.

```mermaid
flowchart LR
A[expr] --> B[buildCircuit]
C[trace] --> D[circuitState]
B --> E[stateOf]
D --> E
E --> F[Drawn nodes]
```

## Drawing wires, chips and switches
Lines: 111-171

wire draws the line from a child to its parent. It builds a path through four points using roundedEdgePath. The stroke color depends on the child's status: failure, focus when done or running, or quiet. A skipped child gets a faint dashed stroke, and a running one gets a moving dash through an animate element, unless the user prefers reduced motion. The wire can carry a label and, when done, a value chip.

valueChip makes a small rounded rectangle sized from the text length. Booleans get a pass or fail tone; the chip also has a title with the full JSON.

switchGlyph draws one switch for a child of an and or or node. Its lever position depends on whether the child is decided and whether the value is truthy: closed, open, or undecided. Spreading an object with a conditional, as in the spread of a ternary, adds test attributes only for open switches.

## The body of each node form
Lines: 173-327

body returns the picture of a node. It picks a tint, then defines two small closures, frame and caption, for the box and the text. Non call nodes get just a frame and a caption. For calls the code uses a switch statement on n.form.

Series draws a rail down the right with a segment per child; a variable named lit stays true only while every earlier child is done and truthy, so the rail goes dark after the first failing switch. Parallel draws two rails with one branch per child. Branch draws curved tracks for the then and else children and highlights the one taken, found from the condition. Conveyor reads the collection value, takes the lambda body's results, and draws a belt with one pill per item, marked done with a check or a cross, or pending. Ladder draws a rung per child colored by status. Actuator embeds the AvlEffect atom in a nested svg and shows a zone label when done. Invert draws a triangle and a circle. Template draws a dashed frame. The default case draws a plain frame and caption.

```mermaid
flowchart LR
A[body] --> B[series]
A --> C[parallel]
A --> D[branch]
A --> E[conveyor]
A --> F[3 more forms]
```

## Walking the tree and the layout
Lines: 329-398

A walk function draws children first and then the node, so wires sit below nodes. Each node group carries data attributes for tests, such as kind, form and status, and an animated halo when active. After the walk, the root's state decides the output wire, a pass or fail circle for a boolean, and a value chip.

The returned tree uses Box and Typography. If there is a title or showCode, a header shows the title and the code in a code element via formatSExpr. The svg sits in a scrolling box and uses a view box in logical units scaled by scale. Below it, when there is narration, a line shows the step number and total, the sentence, and the call stack as small chips with the last frame highlighted. The last lines set displayName.

## How the crate uses it
Lines: 397-397

The file exports only AvlCircuit and its props type. Which scenes embed it is defined elsewhere; the layout and state logic it relies on are in lib/avl-circuit-layout, not in this file.
