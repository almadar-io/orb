## What this file is for
Lines: 1-26
This file defines GameAudioCue, an invisible React atom that plays sounds a .lolo program has already decided on. The header says it plays the sounds that std-audio-cue resolved, renders null, plays the cue on every bump of a sequence counter but never on mount, crossfades music over a fade time, and starts autostart sounds on the first user gesture while unmuted.

It imports useEffect and useRef from React, the useGameAudio hook from the hooks folder, and the type AudioPlay from @almadar/core. GameAudioCueProps lists cueSeq, cuePlay, musicPlay, autostart, muted and volume. Every field is optional. The comments call muted and volume externally owned and mirrored into the hook, so the program is the source of truth and the component is a bridge.

```mermaid
flowchart LR
A[GameAudioCue] --> B[useGameAudio]
B --> C[playPlan]
B --> D[playMusicPlan]
B --> E[setMuted]
B --> F[setMasterVolume]
```

## The component
Lines: 28-67
The function returns the type null, so the compiler knows it can never render markup. It destructures the props and calls useGameAudio with initialMuted, initialVolume and an autostart list that defaults to an empty array through the nullish operator. The hook, defined elsewhere, returns four functions.

The first effect uses a ref, prevCueSeqRef, holding the last seen cueSeq. useRef creates a box that survives renders without causing one. The effect plays cuePlay only when a cue exists, the counter is defined and it differs from the stored value, then stores the new value. Because the ref starts with the first prop, mounting does not play a sound.

For music, the component takes a key and a source from musicPlay with an empty string as the fallback, and keeps the latest music plan in a second ref, assigned during render. The effect depends only on the key and source strings, so it runs when the track really changes and not whenever the object identity changes. An empty key is the fade-out case, which is handled inside playMusicPlan, defined elsewhere.

Two more effects mirror muted and volume into the hook whenever they are defined. Every effect lists its dependencies, so React reruns it only when they change.

```mermaid
sequenceDiagram
Program->>GameAudioCue: cueSeq bump and cuePlay
GameAudioCue->>GameAudioCue: compare with prevCueSeqRef
GameAudioCue->>useGameAudio: playPlan
```

## How the crate uses it
Lines: 69-71
It sets a displayName and has a default export. Where it is mounted is not in this file. The header names std-audio-cue as the .lolo side that supplies the resolved plans.
