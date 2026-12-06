## What this file is for
Lines: 1-32
This file draws a document details card on iOS: a titled list of fields for one record, with inline editing that sends a patch to the kernel. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. DocumentDetailsMoleculeView is a struct that conforms to View with the props as an AnyCodable value, an onEvent closure and the theme. Its State holds the name of the field being edited, an optional string, and a draft text.

Computed properties read the field definitions with AtomKit.fieldDefs, the entity record, its id as a string and an editable flag, true when a metaCommitEvent is set. The body draws nothing without fields. Otherwise it draws a card with an overline title, which defaults to Details, and one field view per definition, with a border and the card color.

```mermaid
flowchart LR
A[props fields] --> B[card]
C[props entity] --> B
B --> D[field per definition]
```

## Field kinds
Lines: 34-71
label returns the field label or its name. The kind method decides how a field is shown, in order: a declared kind, an image type, a select when options exist, a boolean when the raw value is a bool or the format says so, readonly for arrays and dictionaries, and text. The pattern if case .some(.bool) matches an optional that holds the bool case of AnyCodable. chipLabel and chipId build a label and an id for related items from a dictionary by trying the name, title and label keys in order. The field method draws a small caption with an optional icon and then the value.

## Values and editing
Lines: 73-133
value is a ViewBuilder with a switch on the kind. An image is drawn by ImageRenderer in a box, or a dash when empty. A boolean is a SwitchRenderer disabled unless editable, and its closure commits the new checked state. A select is a SelectRenderer built from the options, and its closure commits the new value. The default case covers text: a readonly or non-editable field uses the readonly view, the field being edited shows an InputRenderer and a save button, and any other editable text is plain text that starts editing when tapped, by copying the value into the draft and storing the field name in editing. Closures name the event types, such as document-field-commit, so that one callback can tell commit from draft changes.

```mermaid
stateDiagram-v2
[*] --> Showing
Showing --> Editing : tap text
Editing --> Showing : save or commit
Editing --> Editing : draft changes
```

## Chips and commit
Lines: 135-178
readonly shows a dash for an empty value, chips for a list or a single dictionary, and the formatted text otherwise. chips draws an AtomFlowLayout of badges, or of buttons when a relationEvent exists, so a tap on a related item sends the field name, the item id and its name.

commit clears editing, reads the commit event and returns early through guard when there is no event, no new value, or the new value equals the current one, which is a comparison between AnyCodable values. Otherwise it sends the event with the record id and a patch dictionary that holds the id and the changed field. The kernel receives only a patch, so no row is rewritten by the view. DocumentDetailsRenderer is a ViewBuilder function that wraps the view in AnyView, with the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant V as DocumentDetails
participant K as onEvent
U->>V: change a field
V->>V: compare with current
V->>K: metaCommitEvent with id and patch
```
