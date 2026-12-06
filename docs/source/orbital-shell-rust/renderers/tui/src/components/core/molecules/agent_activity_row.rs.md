## What this file is for
Lines: 1-17
This generated file renders the agent-activity-row pattern, a single entry of an agent log, in the terminal. The header names the generator script that owns the text. It is a molecule in the core components of the tui renderer.

Imports are the PatternRenderer trait, core client helpers, Value, Rect and Frame. AgentActivityRowRenderer is a unit struct with an associated constant NAME.

## The trait impl
Lines: 19-33
The impl block provides pattern_name and render for PatternRenderer, a trait defined elsewhere. Entity and context are unused. The activity is fetched with get_entity_field and unwrap_or(Value::Null), so a missing field becomes a null value and not an error. unwrap_or on an Option supplies a default when it is None.

```mermaid
classDiagram
PatternRenderer <|-- AgentActivityRowRenderer
AgentActivityRowRenderer --> Frame : draws on
AgentActivityRowRenderer --> Value : reads props
```

## The line closure
Lines: 35-66
The closure line takes a Value reference and returns a String. It reads the type field and matches on the string slice. A message shows role and content, tool_call shows a gear with tool name and args, tool_result shows an arrow, the tool name, a check or cross from the success flag and optional detail, llm_response shows a circle with content, and error shows a warning sign with the message. The wildcard arm returns the kind unchanged, which keeps the match exhaustive. This is the same closure as the feed renderer uses, applied to a single entry.

## Drawing the row
Lines: 67-70
The closure is called with a reference to the activity, and its string becomes a Line inside a Paragraph that is rendered into the area. The row is a single line without a border.

```mermaid
flowchart LR
A[activity] --> B[type match]
B --> C[Line]
C --> D[Paragraph]
D --> E[Frame]
```

## How the crate uses it
Lines: 69-69
The core register module, declared elsewhere, maps the pattern name to this renderer.
