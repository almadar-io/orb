## What this file is for
Lines: 1-45
This file renders the agent-activity-row pattern, one line of an agent's activity log, and it also holds the shared helpers that the feed and chat feed files import. It sits in the core molecules folder of the Dioxus renderer crate. The header says text is the English catalog of the web component.

RowFacts is a small struct with a settled flag and a ready count. It derives Clone, Copy and Default. Copy means a value is duplicated on assignment instead of moved, which is only allowed when every field is itself Copy. The pub(crate) marker makes items visible inside the crate but not outside it.

The small helpers follow. field borrows a key from an object Value and returns an Option with a lifetime tied to the input, written with the explicit lifetime a. plain_text_of, kind_of and is_user_message read common fields. render_pattern builds a spec from a name and a list of fields with pattern_spec, defined elsewhere, and asks the registry to render it.

## Typography and row facts
Lines: 46-125
typography_spec builds a typography spec from a variant and text, with Option arguments for color, weight and class. Each Some is pushed onto a Vec of key and value pairs with if let. typography wraps it and renders. row_spec builds an agent-activity-row spec carrying the activity and its facts, so the feed can nest rows as specs.

activity_row_facts walks a slice of items once to compute a RowFacts per row. It keeps a HashMap from orbital names to a stack of open start indices and a HashSet of finished names. The match on the activity kind has three live arms. A start pushes its index, using entry and or_default to create the stack on demand. A done event pops the latest start for that name and marks it settled. A final done row records how many orbitals finished and clears the set. Everything else is ignored by the underscore arm. This is how a spinner turns into a check mark only after its done event arrives.

```mermaid
flowchart LR
A[activities] --> B[activity row facts]
B --> C[settled flags]
B --> D[ready counts]
C --> E[row spec]
D --> E
```

## Describing each kind
Lines: 126-361
RowSpec is a private struct holding an icon, a color as a static string, an optional animation, text, detail lines and an optional raw body. The small spec function fills it. change_kind maps schema change names to an icon and sentence and returns an Option, using return None in the fallback arm inside Some of a match.

describe is a long match on the activity kind returning Option of RowSpec. It builds rows for messages, tool calls, results, file operations, errors, planning, questions, analysis, orbital starts and finishes, schema changes, done and cancelled. Closures named text and opt shorten field reads. The question mark operator in the schema_change arm returns None early if the change kind is unknown. This turns raw log records into display data in one place.

```mermaid
stateDiagram-v2
[*] --> Started : orbital started
Started --> Settled : orbital done
Settled --> Finished : done event
```

## Accordion and raw LLM rows
Lines: 362-519
AccordionEntry holds an id, a header spec and a content spec. accordion converts entries into object values and renders an accordion pattern. llm_summary formats a one-line summary of service, model, seconds, tokens and cost, using format specifiers such as one decimal place. llm_section builds a labeled vstack of two typography specs. llm_row builds the whole raw response row as a nested spec tree: a header with a cpu icon and summary, and sections for the response, system prompt, user prompt and tool calls, wrapped in an accordion.

## Choosing the row body
Lines: 520-684
activity_row calls activity_row_with_jump with no jump event. jump_target builds a payload for orbital and schema change rows. activity_row_with_jump handles three cases in order: raw LLM responses, chat messages that are not from the system, and every other row through describe. Messages from the user are drawn right aligned with typography, others use a markdown-content pattern. Other rows get an icon, a head that becomes an accordion when a raw body exists, details as captions, and an optional jump button built from Option::zip, which pairs two Options into one.

## Thinking row and the renderer
Lines: 685-731
thinking_row shows a spinner and the text Thinking. AgentActivityRowRenderer has a NAME constant. Its render method reads the activity field, rebuilds RowFacts from the facts field with Option::map and unwrap_or_default, reads an onJump or jump event name, and calls activity_row_with_jump. The feed and chat feed files import these helpers, and the registry, defined elsewhere, finds the renderer by name.

```mermaid
sequenceDiagram
participant R as Renderer
participant D as describe
participant G as Registry
R->>D: activity and facts
D-->>R: RowSpec
R->>G: icon and typography specs
G-->>R: Element
```
