## What this file is for
Lines: 1-41
VoteStack is a small React molecule: an up arrow, a count and a down arrow, shaped like the vote control in a forum. It sits in the web renderer's molecules folder and reports a vote either through a callback or through the event bus.

The file declares the types first. VoteStackSize and VoteStackVariant are unions of string literals. VoteValue is a union of up, down, none and null, and the comment explains that the two empty forms, null and the string none, are treated the same, because .lolo enums use the string spelling. VoteStackProps extends A11yProps and has the count, the current userVote, an onVote callback, a voteEvent name typed with EventEmit, plus disabled, size, variant, className and label.

## Size styles
Lines: 43-59
sizeStyles is a Record from VoteStackSize to an object of three class strings for the button, the text and the icon. Because the key type is a closed union, adding a size to the type without adding an entry here is a compile error.

## The component and its handlers
Lines: 61-93
VoteStack is a function component typed React.FC. Defaults are given in the destructuring: userVote null, size md and variant vertical. It reads the event bus with useEventBus and the translator with useTranslate.

isUp and isDown are booleans computed from userVote. handleUp and handleDown are built with useCallback, which keeps their identity the same across renders while the dependencies are unchanged. Each one picks the next value: if the same arrow is clicked again, the next vote is null, which clears the vote, otherwise it is the arrow's value. It then calls onVote when present and, if a voteEvent name was given, emits UI plus that name on the bus with the payload next.

```mermaid
sequenceDiagram
User->>VoteStack: click up
VoteStack->>VoteStack: handleUp
VoteStack->>Caller: onVote next
VoteStack->>EventBus: UI voteEvent
```

## Rendering
Lines: 95-174
The root is a div with role group and an aria-label taken from the rest props, the label prop, or a translated default. The class list is built with cn, a helper that joins class names and drops falsy ones. It chooses flex column or row by variant, and fades the control when disabled. A comment explains the w-fit class: without it a stretch wrapper would make the pill page wide.

Inside are two real button elements and a span. The buttons carry aria-pressed for the vote state, translated aria labels, and Tailwind classes that colour the arrow primary when active. Icon draws the chevrons. The span in the middle shows the count with aria-live polite so screen readers hear changes. Rounded corners and borders switch between vertical and horizontal variants.

## Export and use
Lines: 176-176
The displayName is assigned for debugging. The molecule is re-exported through the molecules index of this folder. The file does not show which patterns or atoms render it.
