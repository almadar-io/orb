## What this file is for
Lines: 1-24
choice_button.kt defines ChoiceButtonRenderer, the Compose function for the choice-button pattern: a full width option button used in quizzes and menus, which can be selected, numbered and iconed. It is in generated.patterns.core under atoms. The extra imports bring in the semantics selected property and the semantics modifier. The signature is the shared one.

## Reading props
Lines: 25-32
The function reads the palette, the text, the action, selected, disabled and icon. hasIndex is computed by casting props to a JsonObject with the safe cast and checking that the index key exists, which allows an index of zero to count as present, something a default value read could not tell apart. iconSize comes from the iconography local.

## The button
Lines: 33-48
A Box fills the width with propagateMinConstraints so the child receives the incoming minimum size. Inside it is an OutlinedButton. Its onClick sends the action, if there is one, with eventEnvelope of the props and the payload object. The shape is the interactive corner. The Material border is null and the host draws its own with almadarBorder in the accent color when selected and the normal border color otherwise. The container color is a translucent accent when selected and a translucent muted color when not.

The modifier chain adds the verification tag, the aria label and a semantics block that sets selected, which is read by accessibility services. Inside the block, this.selected refers to the semantics property while the right side is the local value of the same name.

```mermaid
flowchart LR
A[selected] --> B[container color]
A --> C[border color]
A --> D[semantics selected]
B --> E[OutlinedButton]
C --> E
D --> E
```

## Row content and use
Lines: 49-66
The button's content is a Row at full width with the sm gap. When an index exists, it shows the number followed by a dot, in the theme's numeric text style, in bold and in the accent color when selected. When an icon is named it draws it. Then it shows the text in the sm type size.

```mermaid
sequenceDiagram
participant User
participant Button
participant App as onEvent
User->>Button: tap
Button->>App: action with payload
```

The registry in another file maps choice-button here, and quiz style patterns draw their options through it.
