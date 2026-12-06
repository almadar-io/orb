## What this file is for
Lines: 1-21
This file renders the number stepper molecule: a minus button, a value and a plus button, with press and hold auto repeat. It is part of the iOS shell's SwiftUI renderers in the molecules tier.

NumberStepperMoleculeView is a struct conforming to View. It has two State properties. value holds the current number and hold holds an optional Task, Swift's handle for an asynchronous job, typed Task of Void and Never to say it returns nothing and cannot throw. A custom init seeds value from the value prop through the _value storage. Computed properties give the step, defaulting to one, and the optional lower and upper bounds from min and max.

## Committing a value
Lines: 23-34
The commit function takes a proposed number. It snaps it to the step by dividing, rounding and multiplying back, with a step of zero treated as one. It then clamps it between the bounds, using negative or positive infinity when a bound is missing, so no special case is needed. It stores the result in value. If an action event is set, it copies any existing actionPayload dictionary, adds the new value, and sends the event.

```mermaid
flowchart LR
A[Proposed value] --> B[Snap to step]
B --> C[Clamp to bounds]
C --> D[Store value]
D --> E[Send action event]
```

## Press and hold
Lines: 36-52
The hold function returns a Gesture. It uses a DragGesture with zero minimum distance, so it fires on touch down. On change, if no hold task exists, it starts one that waits 400 milliseconds, then loops while the task is not cancelled, committing the value plus the delta on the main actor with await MainActor.run, and sleeping 100 milliseconds between steps. On end it cancels the task and clears it. The structured concurrency idea here is that cancellation is cooperative: the loop checks Task.isCancelled to stop.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Waiting : touch down
Waiting --> Repeating : after 400 ms
Repeating --> Idle : touch up
Waiting --> Idle : touch up
```

## The body and controls
Lines: 54-85
The body reads the size and disabled flags, and computes atMin and atMax with optional map. An HStack holds a minus control, the value text, and a plus control. A control is disabled when the whole stepper is disabled or the bound is reached. The container gets a surface background, a rounded clip, a border, reduced opacity when disabled, and an accessibility label. An onChange handler updates value when the prop changes from outside.

The control function builds a ghost icon ButtonRenderer whose tap commits the value plus the delta, and attaches the hold gesture with simultaneousGesture so a tap and a hold both work.

## The public renderer
Lines: 87-94
NumberStepperRenderer is the ViewBuilder entry returning AnyView. The registry elsewhere in the shell calls it for the number stepper pattern.
