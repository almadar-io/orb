## What this file is for
Lines: 1-68
This file draws the branching logic builder on iOS: an editor for survey rules of the form if a question has a value, go to another question, plus a graph view of those rules. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only.

BranchingEdgeShape is a struct that conforms to Shape. It holds a start point, an end point, a bend x position and an arrowhead size. Its path method moves to the start, adds a cubic Bezier curve whose two control points share the bend x, and then adds two short lines that form an arrowhead at the end point. A Shape produces a Path from a rectangle, and here the rectangle is ignored because the points are absolute.

BranchingLogicBuilderMoleculeView is a View struct with the props as an AnyCodable value, defined elsewhere, an onEvent closure and the theme. Its State holds the rules array, seeded in the init through the underscore wrapper name, and a flag for the graph view. Private constants name the events, such as ADD_RULE and DELETE_RULE, and the end-of-survey target. Computed properties read the questions and the read-only flag. The broken method checks whether a rule's source and target questions still exist.

```mermaid
flowchart LR
A[props rules] --> B[State rules]
B --> C[editor]
B --> D[graph view]
```

## Committing changes
Lines: 51-68
commit stores a new rules array and then sends the rulesChange events named in the props, with the rules in the payload. change maps over the rules, and for the rule with a matching id, it merges new values into a copy of its dictionary. The guard statement returns other rules unchanged. Rules are values, so every edit builds a new array and the State update triggers a redraw. chips reads a list value as strings.

## The body and the editor
Lines: 70-137
The body shows a header with a route icon, a title, a rule count badge and a broken count, a pair of tab buttons, and then the graph or the editor. The tab method builds a ButtonRenderer child whose closure flips the graph flag and sends the event. An onChange modifier watches the s-expression text of the incoming rules and replaces the State when the host sends new ones. The text comparison works because the sexpr helper gives a stable string for equal values.

The editor shows an empty message or a row for each rule, and unless read-only, an Add rule button. Its closure builds a fresh rule with an id from the current time and a short random string, the first question as source, an equals operator, the first option value and the next question or the end target. It commits the rules plus the fresh one and sends the add event.

```mermaid
stateDiagram-v2
[*] --> Editing
Editing --> Graph : VIEW_GRAPH
Graph --> Editing : VIEW_EDIT
Editing --> Editing : ADD_RULE or DELETE_RULE
```

## Rows and value controls
Lines: 139-257
options builds the question choices, with an optional end of survey entry. picker wraps SelectRenderer and passes the selected value to a closure. The commit parameter name shadows the method of the same name inside the helper, which is legal but worth noticing. row draws one rule as a flow layout: If, a source picker, an operator picker, a value control, go to, a target picker and a delete button. A broken rule gets an error border and badge.

switchOperator converts the stored value when the operator changes to or from in: a scalar becomes a list, or the first list item becomes a scalar. valueControl is a ViewBuilder with three cases: a chip list with a filter pill per value and an add picker or a text input for operator in, a select when the source question has option values, and a text input otherwise. Closures capture the rule id and call change, so each control edits one field.

## The graph and the entry point
Lines: 259-317
graphView lays questions out as a column of nodes plus an end node, using sizes from AlmadarSizes and theme spacing. A closure named top returns the vertical position of an id. Inside a two-direction ScrollView and a ZStack, each rule with known endpoints draws a BranchingEdgeShape with its own bend, and a small label drawn through the label method, positioned at the middle of the edge. Nodes are drawn with position modifiers. label formats the operator and value, with list syntax for in.

BranchingLogicBuilderRenderer is a ViewBuilder function that wraps the view in AnyView, with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.
