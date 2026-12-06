## What this file is for
Lines: 1-13
typewriter_text.kt defines TypewriterTextRenderer, the Compose function for the typewriter-text pattern, text that appears one character at a time and then reports that it is complete. It is in generated.patterns.core under atoms, uses the standard imports and the shared renderer signature.

## Props and state
Lines: 14-24
The function reads the full text, a speed in milliseconds per character (default 40) and a start delay (default 0), both converted to Long with toLong because the coroutine delay function takes a Long. It also reads the onComplete event name. The visible text is var shown by remember(full) { mutableStateOf("") }, so a new text restarts from empty.

## The typing coroutine
Lines: 25-33
A LaunchedEffect keyed on the text, the speed and the delay runs a coroutine whenever one of them changes, and cancels the old one first. It clears shown, waits for the start delay with kotlinx.coroutines.delay, then loops from 1 to the text length. Each pass sets shown to the substring of that length and suspends for the speed. When the loop ends, it sends the complete event with eventEnvelope of the props if the name is not empty.

delay is a suspend function, so the loop waits without blocking the UI thread, and the cancel behaviour of LaunchedEffect makes the loop stop cleanly if the composable leaves the screen mid text. The one subtle thing is that the loop runs one more delay after the last character, before the event, which gives the finished line a short pause.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Typing : start delay ends
Typing --> Complete : last character shown
```

## Drawing
Lines: 34-40
A Text shows the current slice in the base size and the foreground color. The accessibility label is the aria-label or the full text, so a screen reader reads the whole sentence at once instead of each new character.

```mermaid
sequenceDiagram
participant Effect as LaunchedEffect
participant Text
participant App as onEvent
Effect->>Text: shown grows
Effect->>App: onComplete
```

The registry maps typewriter-text here. Dialogue patterns elsewhere reveal text by a prop instead, and this atom owns its own timing.
