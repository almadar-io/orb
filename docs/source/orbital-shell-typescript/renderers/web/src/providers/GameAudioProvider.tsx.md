## What this file is for
Lines: 1-31

This file is a React provider in the web renderer's providers folder. It exposes the shell's audio controls, mute and master volume plus the plan players, to any component below it through a React context. The header comment says the audio is the one the kernel's audio host asks play through, whether or not anything is mounted, so this provider is only a window onto that shared output.

The imports show where the pieces come from. shellAudio comes from lib/audio-out, the hook useGameAudio and its GameAudioControls type come from hooks/useGameAudio, and UiError comes from the core module. The 'use client' directive on the first line marks the file as client-only code for bundlers that understand it.

## The context and its two hooks
Lines: 32-66

GameAudioContextValue is a type built with the Pick utility, a generic mapped type that selects named keys from another type. Here it keeps muted, setMuted, masterVolume, setMasterVolume, playPlan, playMusicPlan and stopMusic from GameAudioControls, so the context never drifts from the hook's own types.

GameAudioContext is created with createContext and a default of null, and it gets a displayName for React devtools. Two hooks read it. useGameAudioContext throws an Error when the value is null, which makes the provider a hard precondition. useGameAudioContextOptional returns the value or null, so a component can render standalone with a local fallback. A context default of null with a union return type is the usual way to make a missing provider visible in the type system.

GameAudioProviderProps lists children, an optional initialMuted, and three closed-circuit props: className, isLoading and error. Those three are accepted for runtime compatibility and never read.

```mermaid
flowchart LR
A[GameAudioContext] --> B[useGameAudioContext]
A --> C[useGameAudioContextOptional]
B -->|throws if null| D[Component]
C -->|null allowed| D
```

## The provider component
Lines: 67-94

GameAudioProvider destructures only children and initialMuted, which is how the unused props stay unused. It calls useGameAudio with out set to shellAudio and takes back the plan players and the mute and volume controls. A useEffect with initialMuted as its dependency calls shellAudio.setMuted when initialMuted is defined, so the initial state is pushed into the shared output once and again only if the prop changes. An effect is the way React runs side effects after render, and the dependency array says when it re-runs.

The component builds a value object and renders GameAudioContext.Provider around the children. It returns React.JSX.Element, sets a displayName, and also has a default export.

```mermaid
sequenceDiagram
participant App
participant GameAudioProvider
participant useGameAudio
participant shellAudio
App->>GameAudioProvider: initialMuted
GameAudioProvider->>useGameAudio: out shellAudio
GameAudioProvider->>shellAudio: setMuted
```

## How the rest of the crate uses it
Lines: 94-94

Toggle buttons and audio-aware components call useGameAudioContext or the optional form to read and change mute and volume. The audio output itself, the hook, and the UiError type are defined in other files, so this file only wires them together.
