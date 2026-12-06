## What this file is for
Lines: 1-32
This file defines useGameAudio, the React bridge to an AudioOut object from the lib folder. The comment explains two systems: a pool of sound effects played instantly and concurrently, and a music player that crossfades between looping tracks. Both play what std-audio-cue has already resolved into an AudioPlay plan, so this hook decides nothing about which sound plays.

It also explains the browser autoplay rule: audio is blocked until a user gesture, so the autostart sounds begin on the first gesture. That logic lives inside AudioOut; the hook only hands it the list.

The file re-exports the types SoundEntry, AudioManifest and AudioPlay from the core package with export type, and imports AudioPlay for its own use. Core owns those shapes so that the pattern extractor and generated factories agree on them.

## The control and option types
Lines: 34-60
GameAudioControls is the object the hook returns. It has playPlan and playMusicPlan, which take a plan, stop for one key, stopAll, stopMusic with a fade duration in milliseconds, and a muted flag and master volume each with a setter. UseGameAudioOptions has an initial muted flag, an initial volume, an optional autostart list and an optional out, which is an AudioOut passed in from outside, such as the shell's.

```mermaid
flowchart LR
A[UseGameAudioOptions] --> B[useGameAudio]
C[AudioOut] --> B
B --> D[GameAudioControls]
```

## Owning or borrowing the audio object
Lines: 66-76
The function destructures its options with defaults. The state initializer given to useState runs only on the first render: it creates a new AudioOut unless a shared one was passed, in which case the owned value is null. The audio used is the shared one when present, else the owned one, chosen with the nullish coalescing operator. If neither exists it throws an Error.

An effect returns a cleanup function that disposes the owned audio on unmount. Because owned is null for a shared object, a shared AudioOut outlives the component, which is the ownership split the header describes.

## Subscribing to changes
Lines: 78-85
useSyncExternalStore reads values from a store outside React. It takes a subscribe function, a snapshot getter and a server snapshot getter. Here the store is the AudioOut: subscribe registers a listener, and the snapshot reads out.muted or out.masterVolume. This keeps muted and masterVolume correct even when something else changes them.

The autostart list is turned into a string signature by joining each key and source with separator characters, and useMemo returns a stable array while the signature is unchanged. This avoids re-running the effect when the caller passes a new but equal array. The effect then calls out.setAutostart.

## The returned controls
Lines: 87-100
A second useMemo builds the controls object. Each function is a thin arrow that forwards to the matching AudioOut method. The memo depends on out, muted and masterVolume, so the object stays the same between renders unless one changes. Last, the file sets displayName on the hook, a label for debugging tools. AudioOut itself is defined in lib/audio-out, so what each method does is told there.
