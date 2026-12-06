## What this file is for
Lines: 1-30
This file draws one commit row on iOS: a summary of a commit with its message, hash, author, time, line counts and an optional restore button. It sits in the molecules folder of the SwiftUI renderers, and the comment says a molecule is a grouped container styled by tokens only. CommitRowMoleculeView is a struct that conforms to View, with the props as an AnyCodable value, an onEvent closure and the theme from the environment.

The computed sha property reads the hash. The private kindIcon method maps a commit kind such as user, agent, restore, undo, redo, snapshot or merge to an icon name through a switch statement, and returns an empty string by default, so a missing kind shows no icon. The body reads the selected flag and the select and restore event names, then builds an HStack with the summary and an optional restore button.

```mermaid
flowchart LR
A[props] --> B[summary]
A --> C[restore button]
B --> D[select event]
C --> E[restore event]
```

## The row and the summary
Lines: 26-69
The summary is made tappable by chaining onTapGesture on the view, which sends the select event with the sha. The modifiers combine the children for accessibility and add the button trait, plus the selected trait when selected. The restore button is built through ButtonRenderer with a ghost style and a payload with the sha, and it is hidden for the current commit. The row gets padding, a muted background when selected and a clip to the interactive radius. verificationContainer attaches a test id made by VerificationIds.row from the sha.

The summary property is a VStack. The first line has the kind icon and the message, truncated. The second line is an AtomFlowLayout that wraps: the first seven characters of the sha as monospaced text, the author, the timestamp, badges for additions and deletions that appear only when the props carry those keys, and a Current badge. Checking the dictionary key and not the number means a count of zero still shows.

## The renderer entry point
Lines: 71-78
CommitRowRenderer is a ViewBuilder function that wraps the view in AnyView and has the signature shared by every renderer in this folder, so a registry elsewhere can look it up by pattern name.

```mermaid
sequenceDiagram
participant U as User
participant R as Row
participant K as onEvent
U->>R: tap summary
R->>K: selectEvent with sha
U->>R: tap Restore
R->>K: restoreEvent with sha
```
