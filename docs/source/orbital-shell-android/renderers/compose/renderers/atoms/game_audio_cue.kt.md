## What this file is for
Lines: 1-27
game_audio_cue.kt defines the game-audio-cue pattern for Android. Unlike most atoms it draws nothing: GameAudioCueRenderer is a composable that owns a small audio engine on top of MediaPlayer and plays sounds that the kernel has already planned. The imports are specific, not wildcards, and cover MediaPlayer, Handler, SystemClock, lifecycle observers and a few JSON helpers. It is in generated.patterns.core.

The comment on the data class says a sound is a std-audio-cue result and that the host plays it as given, so the choice of what to play lives in std .lolo code and the host only does raw audio work.

## Sound plans
Lines: 28-51
Sound is a private data class with a key, a source, a volume, a loop flag, a pool size and a fade time in milliseconds. A data class gets equals, hashCode and copy generated, which this file relies on to detect a changed music plan.

The extension function JsonElement?.sound reads a plan object. A local function text reads a string field. Each field is read with a safe cast and each missing one runs return invalidPlan(plan) through the elvis operator, so one absent field aborts the whole parse with null. This is strict decoding with no defaults, as the host is not allowed to invent values. invalidPlan logs the error with Log.e and returns null.

```mermaid
flowchart LR
A[Plan JSON] --> B[sound]
B --> C[Sound]
B --> D[invalidPlan]
D --> E[null and log]
```

## The audio driver state and sync
Lines: 52-91
AudioDriver is a private class holding a Context. Its nested class Voice pairs a MediaPlayer with its Sound and tracks whether it is prepared and an optional ready callback. The driver keeps a main thread Handler, a map of sound pools by key, the current music voice and fade bookkeeping, the previous cue sequence and music plan, and flags for unlocked, paused and muted plus the master volume.

sync reads the props. It stores muted and volume, reads cueSeq and the musicPlay plan, and changes the music when this is the first sync or the plan differs from the previous one. A cue plays only when the sequence number has changed since the last sync, which turns a counter into a one-shot trigger. On the first unmuted sync it plays every autostart sound once. It ends by calling applyVolumes. Comparing with the stored previous values is how the driver stays idempotent when Compose calls sync again on every recomposition.

## Voices, pools and music
Lines: 92-185
level returns zero when muted or paused, otherwise the sound volume times the master volume capped at one. voice builds a MediaPlayer. A source starting with http, https or file goes through Uri.parse, and any other path is opened from the app's assets through openFd with use, which closes the descriptor afterward. It sets looping, a prepared listener that starts playback unless paused, and an error listener that logs and returns true. prepareAsync starts loading without blocking. A try and catch releases the player and returns null on failure, so one bad file does not crash the app.

play skips when muted, gets or creates the pool for the key with getOrPut and enforces the pool size: a looping sound is dropped when the pool is full, while other sounds release the oldest voice. The new voice is removed and released when it completes.

changeMusic cancels any pending fade, releases an old outgoing fade, and swaps tracks. An empty key means stop and calls fadeOut. Otherwise it prepares the incoming voice. With no outgoing track or a zero fade time it just starts at the right level. Otherwise an anonymous Runnable object, an object expression, runs every fifty milliseconds on the Handler, cross fading by moving the volume of each voice by the progress from SystemClock.uptimeMillis.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Fading : music changes
Fading --> Playing : progress reaches one
Playing --> Idle : key empty
```

## Fade out and lifecycle
Lines: 186-235
fadeOut releases the outgoing voice immediately when the fade time is zero or the app is paused, and otherwise runs the same Runnable pattern to lower the volume. applyVolumes sets every voice's volume from level. suspend pauses everything prepared and cancels fades, resume starts them again, and close releases every player and clears the pools.

## The composable
Lines: 236-254
GameAudioCueRenderer takes the standard props, modifier and onEvent, though it uses only props. It gets the Context and the lifecycle of the current owner. remember(context) creates one AudioDriver per context, using the application context to avoid leaking an activity. SideEffect calls sync after every successful recomposition, which is the right hook for pushing Compose state into an object that lives outside Compose.

DisposableEffect keyed on the driver and lifecycle adds a LifecycleEventObserver. A when on the event suspends the driver on ON_STOP and resumes on ON_START, so music stops when the app goes to the background. onDispose removes the observer and closes the driver.

```mermaid
sequenceDiagram
participant Compose
participant Driver as AudioDriver
participant Player as MediaPlayer
Compose->>Driver: sync props
Driver->>Player: prepare and start
Compose->>Driver: ON_STOP suspend
```

The registry in another file maps game-audio-cue here, and the file uses RenderersCommon helpers bool and float from the same package.
