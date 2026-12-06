## What this file is for
Lines: 1-40
BranchingLogicBuilder is a molecule of the web renderer for editing survey branching rules: if the answer to a question matches a condition, go to another question or to the end of the survey. It offers a rules editor and a graph view of the same rules. The file has no header comment, so everything below comes from the code.

The imports include isJsonObject and event types from @almadar/core, six icons from lucide-react, many atoms from the core barrel (Select, Typography, Button, Input, Badge, Card, FilterPill, Box) and the hooks useEventBus, useTranslate and useContentSurface.

The domain types follow. BranchingQuestion has an id, a label and optional optionValues. BranchingOperator is a union of equals, not-equals, contains and in. END_OF_SURVEY is an exported constant with the value end-of-survey. BranchingRule has a source question id, an operator, a value that is a string or a string array, and a target. The target type is string or typeof END_OF_SURVEY, which uses typeof in a type position to refer to the constant's literal type. BRANCHING_OPERATORS is a readonly list of the operator names used at runtime.

```mermaid
classDiagram
BranchingRule --> BranchingOperator : operator
BranchingRule --> BranchingQuestion : source and target
BranchingLogicBuilderProps --> BranchingRule : rules
BranchingLogicBuilderProps --> BranchingQuestion : questions
```

## Type guards for untyped payloads
Lines: 42-92
The props accept either typed arrays or EventPayloadValue, the loose shape that arrives from a render-ui binding. Three type guard functions turn that into safe types. isTextList returns value is string[], a type predicate: when the function returns true, TypeScript treats the argument as that type in the calling branch. isQuestionList and isRuleList check that the value is an array and that every element is a JSON object with the right fields, using isJsonObject from core, typeof tests, and a membership test against BRANCHING_OPERATORS.

BranchingLogicBuilderProps extends A11yProps and has questions, rules, a surface mode, an onRulesChange callback, a rulesChangeEvent typed with a payload of rules, readOnly and className. ViewMode is edit or graph. generateRuleId builds an id from Date.now and a random base 36 string.

## Helpers and the rule row
Lines: 94-197
questionsToOptions maps questions to select options and appends an end-of-survey option when a label is given. isRuleBroken checks that the source exists and the target exists or is the end constant.

RuleRow is a component for one rule, with props for the rule, the questions, readOnly, broken, onChange and onDelete. useMemo caches the option lists with the translate function as a dependency. valueOptions come from the source question's optionValues. The handlers all build a new rule by spreading the old one and replacing a field, so the rule object is never mutated. handleOperator converts the value between a list and a single string when the operator switches to or from in, so the data matches what the operator needs. handleAddChip adds a value only if it is new. The casts like v as string appear because Select may hand back string or string[].

## The rule row markup
Lines: 197-330
A bordered Card has a row that reads like a sentence: If, a source Select, an operator Select, a value editor, Go to, and a target Select. For the in operator, the value editor shows FilterPill chips that can be removed, plus either a Select of remaining options or a text Input that adds a chip on Enter. Otherwise it shows a Select when the question has option values, or a text Input. A delete Button carries action and actionPayload props, which declare the event the click means. When broken, the card gets an error border, the Selects show an error, and a Badge says so.

```mermaid
flowchart LR
A[Source Select] --> B[Operator Select]
B --> C[Value editor]
C --> D[Target Select]
D --> E[Delete Button]
```

## The graph view
Lines: 332-465
LogicGraph draws the rules as an SVG. Layout constants set node width, height, gap and padding. useMemo builds the item list, with the end of survey node appended, and a Record of positions that stacks nodes in one column. Each rule becomes a cubic Bezier path, written as an SVG path string with an M command and a C command, from the right edge of the source node to the right edge of the target, bowing out by an offset that cycles with the index so overlapping curves separate. A small label rectangle and text show the operator and value, with a character length rule for the box width.

An arrowhead marker is defined once and referenced with url. Node rectangles use CSS variables for colour, and the end node has an error stroke. Labels longer than 22 characters are cut with an ellipsis for display only. The output passes through contentSurface.provide.

## The main component
Lines: 467-628
BranchingLogicBuilder narrows the two payload props with the guards, falling back to empty lists. It copies the incoming rules into state and a useEffect resets that state whenever the rules prop changes. updateRules sets state, calls onRulesChange and emits UI: plus the rulesChangeEvent name with the new rules.

handleAddRule needs at least one question, and creates a rule from the first question, with the second as target or the end constant. handleRuleChange maps and handleRuleDelete filters, both creating new arrays. brokenCount is a useMemo over the rules. The header shows a title, a rule count badge using one or other translation keys, a broken count badge, and two Buttons that switch the view. The body shows either a list of RuleRow elements, an empty card with two possible messages, and an Add rule button, or the LogicGraph.

```mermaid
stateDiagram-v2
[*] --> Edit
Edit --> Graph : click logic graph
Graph --> Edit : click rules
```

## How the rest of the crate uses it
Lines: 628-628
displayName is set at the end. The exports BranchingLogicBuilder, END_OF_SURVEY and the three types are available to survey editors and to the pattern registry. The Select, Card and event bus pieces are defined elsewhere in the core barrel.
