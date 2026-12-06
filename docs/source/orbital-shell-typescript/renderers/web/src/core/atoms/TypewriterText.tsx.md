## What this file is for
Lines: 1-30
TypewriterText reveals a string one character at a time, with a blinking cursor that disappears at the end. It is a client component using Typography for the text, the reduced-motion hook, and the event bus.

TypewriterTextProps extends A11yProps with text, speed in milliseconds per character, startDelay, className and onComplete. The onComplete prop is not a function but an EventKey: when typing finishes, the component emits UI colon that name on the bus, which fits the declarative style of the renderer.

## State and the stable callback
Lines: 32-48
The component is a React.FC with defaults of 40 milliseconds and no delay. safeText guards against a non-string value by converting with String and nullish coalescing. State holds charCount, how many characters are shown, and started, which begins true only when there is no delay.

completeRef is a ref holding a function. Its current value is reassigned on every render to a closure that emits the event. Effects can then call completeRef.current without listing the bus or the prop as dependencies, avoiding stale closures and needless effect restarts.

## Three effects
Lines: 50-96
The first effect handles the delay. With no delay it marks started and returns undefined. Otherwise it resets, sets a window.setTimeout and returns a cleanup that clears it. The second effect resets the count when the text changes.

The third effect does the reveal. It returns early when not started. If reduced motion is on or all characters are shown, it calls the completion callback and stops. Otherwise it starts a window.setInterval that increments the count with the functional form of setState, which receives the previous value. When the next count reaches the length, it clears the interval itself. The cleanup also clears the interval. Because charCount is in the dependency list, the effect restarts after each step; the code handles that safely.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Typing : delay done
Typing --> Complete : all characters shown
Complete --> Waiting : text changes
```

## Rendering
Lines: 98-115
isComplete is true under reduced motion or when every character is shown. With reduced motion the full text shows at once; otherwise slice takes the first charCount characters. The Typography is inline and the cursor is a thin pulsing span that is aria-hidden and shown only until complete. Hero sections and chat views elsewhere in the crate can use this atom.
