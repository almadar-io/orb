## What this file is for
Lines: 1-47
This file renders the branching-logic-builder pattern, an editor for survey rules of the form if a question has a value, go to another question. It sits in the core molecules folder of the Dioxus renderer crate. Most of the file builds spec values that the registry draws; a few parts, such as the graph, draw SVG directly.

Constants name the special end target, a separator character used inside event names, and the four operators. A static atomic counter makes rule ids. BranchingLogicBuilderRenderer is a unit struct. Question holds an id, a label and optional option values. RuleValue is an enum with One for a single string and Many for a list, and Rule holds the id, source, operator, value and target. The derive of Clone and PartialEq lets Dioxus compare rule lists.

## Parsing props
Lines: 48-123
text_list reads an array of strings and returns None if any item is not a string. The question mark operator on as_array returns None early, and collecting an iterator of Options into one Option gives all or nothing. question_of and rule_of use the same idea to turn a Value into a Question or Rule, returning None when a required field is missing or the operator is not in the list. questions_of and rules_of collect all or nothing again and fall back to an empty Vec.

rule_value converts a Rule back to a Value so it can be sent in an event. is_broken checks whether the source and target questions exist, with the end target always valid.

```mermaid
flowchart LR
A[props] --> B[question of]
A --> C[rule of]
B --> D[questions]
C --> E[rules]
E --> F[is broken]
D --> F
```

## Events carried in names
Lines: 124-258
new_rule_id builds an id from the clock in milliseconds and the atomic counter in hex. event_name joins a kind and an id with the separator, so an event name carries its meaning inside the string.

Ctx is a Clone struct with a signal of rules, a graph signal, the questions in an Rc, the parent sink and an optional change event. update stores the new rules in the signal and tells the parent with a rules payload. handle takes an event name and payload and returns a bool telling whether it consumed the event. It splits the name with split_once, then matches the kind. View switches graph mode, add creates a rule from the first question, del filters one out, and src, op, val, tgt, chipadd and chiprm edit one rule with an inner match inside a map closure. A change of operator to in turns a single value into a list, and back, using a match on a tuple of the value and a bool. Unknown kinds return false so other handlers may use them.

```mermaid
sequenceDiagram
participant U as User
participant C as Ctx handle
participant P as Parent sink
U->>C: event with kind and id
C->>C: edit rules
C->>P: rules change event
```

## Spec helpers and drawing one rule
Lines: 259-574
A set of small functions build specs through pattern_spec, defined elsewhere: typography, options_value, badge, button, select, text_input and flex_box. They take simple arguments and return a Value. options_value takes anything that implements IntoIterator of pairs, a trait bound that accepts vectors, arrays and iterators alike. Using specs means this file never writes HTML for the rule controls.

rule_row builds the spec for one rule card. It prepares options for sources, targets, operators and values, with the end target chained onto the targets with chain. The value cell depends on the operator. For in, the chips are filter-pill specs and an add control is a select of remaining values or a text input. For other operators a select or a text input holds one value. The row joins labels, selects, the value cell, a go to label with an arrow icon and an optional delete button. bool::then_some adds the broken message only when the rule is broken. The row is wrapped in a bordered card spec, with a badge when broken.

## Header and graph layout
Lines: 575-740
header builds the title with a count, a broken count badge and two view buttons. Constants fix node sizes, and the structs GraphNode, GraphEdge and GraphLayout hold the geometry. clip_label cuts long text with an ellipsis, and edge_label formats the rule for an edge.

graph_layout places one node per question and one for the end, stacked vertically, using a HashMap of positions. Edges come from filter_map: a rule with a missing endpoint is skipped by the question mark on get. Each edge is a cubic Bezier path string whose control x is offset by rule index modulo four, so edges do not overlap.

```mermaid
flowchart LR
A[questions] --> B[nodes]
C[rules] --> D[edges]
B --> E[graph layout]
D --> E
```

## Drawing the graph and the component
Lines: 741-900
logic_graph draws the layout as SVG. It defines an arrowhead marker, loops over the edges for paths, label boxes and text, and loops over the nodes for rectangles and labels.

BuilderProps carries the props, view and registry. Builder reads the questions and incoming rules. It keeps the last seen rules in an Rc of a RefCell, and when the incoming rules differ it resets the signal, which keeps the editor in step with the runtime. It then builds a Ctx. The local closure renders a spec with render_with_local_sink, defined elsewhere, so events from the controls reach Ctx::handle first. The header, the empty card and each rule row are rendered this way, with a key made from the rule id and chip count.

## The add button and final markup
Lines: 901-927
The add button is a local spec, disabled when there are no questions. The rsx shows the header, then either the graph or the list of rows. Each row is placed in a Fragment with a key. The add button shows only when not read only.

```mermaid
stateDiagram-v2
[*] --> EditView
EditView --> GraphView : view graph event
GraphView --> EditView : view edit event
```

## The renderer impl
Lines: 928-943
The DioxusPatternRenderer impl returns the NAME constant and mounts Builder with cloned props, an owned view and a registry clone. The registry, defined elsewhere, uses it for branching-logic-builder specs.

## Tests
Lines: 944-1055
A tests module with cfg test is compiled only for cargo test. use super star brings the private items in. Helper functions build questions and rules. The first test checks a two question layout: the size, the node positions, the Bezier paths and the edge labels as exact values. The second test is a control: a rule whose target does not exist draws no edge, and an empty rule list draws only nodes. The third test checks that labels are clipped at twenty two characters and that edge_label joins values. Exact numbers in tests pin the layout to the web version.
