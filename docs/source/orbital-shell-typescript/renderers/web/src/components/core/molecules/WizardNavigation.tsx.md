## What this file is for
Lines: 1-22
WizardNavigation renders the footer buttons of a wizard: Back, a step counter, and Next or Complete. Its header comment says it emits events through the event bus so that traits, the state machines of the runtime, can react. It is a molecule in the web renderer and is built from Box, Button, HStack, Icon and Typography.

## A hook that tolerates a missing provider
Lines: 23-34
useSafeEventBus calls the useEventBus hook inside a try block. If the hook throws because there is no EventBusProvider above the component, the catch block returns a stand-in object with emit, on and once functions that do nothing. This is error handling by exception for a missing context, and it lets the component render in isolation. The returned shape mirrors the real bus.

## Props
Lines: 36-71
WizardNavigationProps extends A11yProps. It needs currentStep and totalSteps. Flags control which buttons show. Labels are optional overrides. onBack, onNext and onComplete are event names typed with EventEmit and a payload holding currentStep and totalSteps. A second family, onBackClick, onNextClick and onCompleteClick, are plain callbacks given as an alternative to events.

## The component
Lines: 73-128
Default values are given in the destructuring. The three event names default to the strings WIZARD_BACK, WIZARD_NEXT and WIZARD_COMPLETE, so the component works with no wiring when a trait listens for those names. Labels fall back to translated strings with the nullish coalescing operator.

isFirstStep and isLastStep are computed from the indexes. Each handler checks for a direct callback first and only otherwise emits UI plus the event name with the payload. So a direct callback replaces the event rather than adding to it.

```mermaid
flowchart LR
A[Click] --> B{Callback given}
B -->|yes| C[onNextClick]
B -->|no| D[Emit UI event]
```

## Rendering
Lines: 130-176
The layout is a bordered Box with flex-wrap, so the three parts can reflow on narrow screens, as the comment says. The Back button is disabled on the first step, and an empty Box keeps the layout when it is hidden. The middle shows the translated Step of text. On the last step, when showComplete is true, a Complete button is shown, disabled unless isValid is true. Otherwise a Next button shows, or an empty Box. The displayName is set.

## How the crate uses it
Lines: 178-178
The file ends with a default export beside the named one. It is a standalone piece, separate from WizardContainer, which builds its own buttons. This file does not show who renders it.
