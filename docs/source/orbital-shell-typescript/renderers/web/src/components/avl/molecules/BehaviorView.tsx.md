## What this file is for
Lines: 1-22

This file defines BehaviorView, which the header describes as an orbital's behavior: one themed state machine per trait. It is a thin wrapper in the avl molecules folder of the web renderer that takes the summary data of an orbital and stacks one AvlStateMachine card per trait.

The imports are React, the A11yProps type from the core package, Box, domPassthrough and useTranslate from the renderer core, EmptyState, the AvlStateMachine sibling and the AvlNodeData type from lib/avl-flow-converter. BehaviorViewProps extends two things at once: Omit of React.AriaAttributes without the keys that A11yProps already defines, and A11yProps. Omit removes named keys from a type, which avoids two conflicting definitions of the same attribute. The one field is data, of type AvlNodeData, and its doc comment carries a long JSON example with fields, traits, pages, trait details and external links.

## The component
Lines: 23-51

BehaviorView is a React.FC that takes data and keeps the rest of the props. It gets t from useTranslate. The details list maps each trait summary to its entry in data.traitDetails, looked up by name, and filters out undefined entries, so a trait without detail data is skipped.

If no details remain, it returns a Box with a test id that holds an EmptyState with a workflow icon and a translated title. The DOM safe subset of the leftover props is spread on the Box with domPassthrough.

Otherwise it returns a column Box. Each detail becomes a bordered card with theme variables for the background, border and shadow, keyed by the trait name, which holds an AvlStateMachine given just the trait. Everything else on the machine uses its defaults. The last line sets displayName.

```mermaid
flowchart LR
A[AvlNodeData] --> B[traitDetails lookup]
B --> C[Card per trait]
C --> D[AvlStateMachine]
B -->|none| E[EmptyState]
```

## How the crate uses it
Lines: 50-50

The file exports the props type and the component. Which zoom or canvas views mount it is defined elsewhere.
