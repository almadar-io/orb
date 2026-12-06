## What this file is for
Lines: 1-56

This file renders the branching logic builder on Android: an editor for survey rules of the form if a question has some value, go to another question. It has a rules view and a graph view. It is a molecule renderer in the Compose shell.

Private const val constants name the events the builder sends (add, delete, edit view, graph view), a local submit action, the end marker and the sizes used by the graph. Private top-level functions follow. branchingBroken says a rule is broken when its source question is missing, or its target is neither the end marker nor an existing question. branchingOptions turns pairs into option JSON for a select. branchingChips reads a rule's value as strings and branchingRuleLabel builds a text such as in plus the chips, or an operator and a value.

## The graph
Lines: 57-126

BranchingGraph is a private composable that draws the rules on a Canvas. It makes one node per question plus a final end node, and a map from node id to a vertical offset computed from the index. The canvas is sized in dp, and withTransform scales by the pixel density so the drawing code can use dp numbers.

For each rule whose two ends exist, the code builds a Path with a cubic curve from the right edge of the source node to the target, with a bend that depends on the rule index so curves do not overlap, draws it, draws a small triangle as an arrowhead, and draws a rounded label box holding the rule text, measured with a text measurer and cut with an ellipsis. Nodes are drawn after, as rounded rectangles with centered text, with the end node drawn in the error color. The whole canvas sits in a Box that scrolls both ways.

```mermaid
flowchart LR
A[questions] --> D[BranchingGraph]
B[rules] --> D
C[end node] --> D
D --> E[Canvas]
```

## State and the edit helpers
Lines: 127-188

BranchingLogicBuilderRenderer keeps the rules in remembered state keyed on the incoming rules, so the local copy resets when the props change, and a view flag. The update lambda stores the new list and sends it to the author's callback event and rules change event when they are named. Small lambdas pick a value from an action payload and copy a rule with one key changed using the plus operator on maps, which builds a new map.

choose is a lambda typed as Composable: in read-only mode it prints the chosen label, otherwise it draws a SelectRenderer that is local, with an assign callback. This shows how a function value can be a composable. A header FlowRow shows the title, the rule count and the count of broken rules, and two buttons switch the view and also send their events. The graph view calls BranchingGraph.

## The rule rows
Lines: 189-312

In the rules view an empty state is shown when there are no rules. For each rule a panel is drawn with a red border when broken. A FlowRow reads like a sentence: the word If, a question select, an operator select, a value editor, go to, and a target select, with a delete button when not read-only. Changing the operator converts the value between a single string and an array. For the in operator the value is shown as removable filter pills, with a select to add known option values or a text input that adds a value on Enter. Every change goes through update, replacing the one rule matched by identity with the triple equals operator.

An Add rule button creates a rule with a time based id and a short random id, the first question as source, the equals operator, the first option value and the second question or the end marker as target. It is disabled with no questions.

The pattern registry, defined elsewhere, maps the pattern name to this function.
