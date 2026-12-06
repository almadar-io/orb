## What this file is for
Lines: 1-24
This file defines GameAudioToggle, a small mute and unmute button for game heads-up displays. The header says it is self-contained: inside a GameAudioProvider it drives the shared audio state, and standalone it keeps a local muted state, so the provider is not a precondition. It shows a speaker emoji when sound is on and a muted speaker when it is off.

Imports come from the core folder (Button, GameIcon, cn, domPassthrough, useEventBus, useTranslate and the UiError type), from @almadar/core (A11yProps, Asset, EventEmit) and from the providers folder, where useGameAudioContextOptional lives.

```mermaid
flowchart LR
A[GameAudioToggle] --> B[useGameAudioContextOptional]
A --> C[useEventBus]
A --> D[Button]
A --> E[GameIcon]
```

## The props
Lines: 26-51
GameAudioToggleProps extends the React aria attributes without the keys of A11yProps, plus A11yProps. Fields are size, className, muted, soundOnLabel, mutedLabel, isLoading, error, onAsset, offAsset and toggleEvent.

The muted comment says that when a caller supplies it the caller owns updates. toggleEvent has the type EventEmit of an object with a muted boolean. EventEmit is a generic type from core that carries the payload shape. The last comment line refers to a prop that is not declared, a stray note.

## Choosing the state
Lines: 58-76
The function takes the props with size defaulting to sm. Note that error is declared in the props but not destructured, so it falls into rest. useGameAudioContextOptional returns the shared context or a falsy value. useState keeps a local flag.

The effective muted value is chosen by a chain of the nullish operator and a conditional: the authored value if given, else the context value if a provider exists, else local state. setMuted is picked the same way. The state label uses a prop or a translated string.

## The click handler
Lines: 78-84
handleToggle is wrapped in useCallback with its dependency list, so its identity is stable. It computes the opposite value, and only writes state when the caller does not own it. When toggleEvent is set it emits through the event bus under the name UI: followed by the event, carrying the new muted value. This is how the button talks back to a .lolo program: it raises an event and does not mutate program state.

## Rendering
Lines: 86-108
A ghost Button receives the passthrough props, the size, loading state, click handler, aria-pressed set to the muted flag and an aria-label from rest or the state label. Inside, it draws a GameIcon of the on or off asset when one is given, or an emoji written as Unicode escapes. The file ends with a displayName and a default export.

```mermaid
sequenceDiagram
User->>Button: click
Button->>GameAudioToggle: handleToggle
GameAudioToggle->>EventBus: UI toggle event with muted
```

## How the crate uses it
Lines: 106-108
Its parents are not shown here. The provider hook and the event bus are defined elsewhere, and the header says HUDs mount it.
