## What this file is for
Lines: 1-29
This file draws the vote stack molecule for the iOS shell's SwiftUI renderers: an up arrow, a count and a down arrow, laid out vertically or horizontally. The tier comment marks it as a molecule styled only by theme tokens.

VoteStackMoleculeView is a View struct with props, an onEvent closure and the theme read from the environment with the Environment property wrapper. It has no local state, since the current vote comes from the userVote prop.

body reads the vote and the variant. It picks a layout as AnyLayout wrapping either a VStackLayout or an HStackLayout, so one layout expression switches axis at runtime. Inside, it places the up arrow, the count text in bold with a larger style for the lg size, and the down arrow. Padding goes on the vertical or horizontal edge set depending on the axis. Modifiers add a fixed size, a surface background, a rounded clip, a border, reduced opacity when disabled and an accessibility label with nested defaults.

```mermaid
flowchart LR
A[userVote] --> B[Up arrow]
A --> C[Count]
A --> D[Down arrow]
```

## The arrow buttons
Lines: 31-46
The private method arrow builds one button for a direction. It computes next as an AnyCodable: null when this arrow is already selected, otherwise the direction string. This means a second tap on the active arrow clears the vote. The explicit type annotation is needed so both branches of the conditional agree.

It returns a ButtonRenderer with child props from AtomKit.child: a primary variant when selected and ghost otherwise, a size, the icon, an accessibility label of Upvote or Downvote, the disabled flag, the voteEvent as the action and a payload holding next. The outer onEvent is passed straight through, so the runtime receives the vote event with the next value.

```mermaid
stateDiagram-v2
[*] --> NoVote
NoVote --> Up : tap up
NoVote --> Down : tap down
Up --> NoVote : tap up
Down --> NoVote : tap down
```

## How the rest of the crate uses it
Lines: 49-56
VoteStackRenderer is a ViewBuilder function returning AnyView. Type erasure lets a registry defined elsewhere hold every renderer under one signature of props, optional modifier and onEvent. The unused modifier parameter keeps that signature uniform.
