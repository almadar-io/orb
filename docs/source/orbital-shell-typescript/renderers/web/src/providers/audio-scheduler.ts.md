## What this file is for
Lines: 1-27

This file is the browser host's answer to two kernel asks, audio/schedule and audio/clock, built on the Web Audio API. It imports HostAskError and the types AudioClockAnswer and AudioScheduleCommand from the shell-runtime kernel host module, which define the ask wire shapes.

Module-level state holds one AudioContext, created lazily, a Map of decoded buffers keyed by source URL, and a Map of active voices keyed by name. The Voice interface keeps a buffer source node, a gain node, the current gain and rate values, and an ended flag. audioContext returns the existing context, undefined when AudioContext does not exist, or creates one. resetAudioScheduler clears all three so tests and host teardown start clean. Module-level mutable state is private to the file because only the exported functions can reach it.

## Loading and starting voices
Lines: 29-59

load takes the context and a source URL. It returns a cached promise when present. Otherwise it creates one from an async arrow function that fetches the URL, throws if the response is not ok, and decodes the bytes with decodeAudioData. Caching the promise, not the result, means two callers that ask at once share one fetch. The promise is stored, and a catch handler deletes the entry on failure so a retry is possible.

begin takes the context, a buffer and a spec of key, start time, offset, optional duration, rate and gain. If a voice with the same key exists, it is stopped at the new start time. It creates a buffer source and a gain node, sets rate and gain, connects source to gain to the destination, records the Voice, and marks ended in the onended callback. It starts with or without a duration depending on whether one was given.

```mermaid
flowchart LR
A[load] --> B[buffers cache]
B --> C[begin]
C --> D[voices map]
```

## The schedule ask
Lines: 61-107

scheduleAudio is async and takes a readonly array of commands. A command is a union with start, stop or ramp, told apart with the in operator, which narrows the type. If no context exists it throws a HostAskError with the code unavailable.

The function first validates every command before anything plays. It copies the existing voice keys into a Set, adds each start key, and for a stop or ramp that names an unknown key throws a HostAskError with the code invalid. Failing before any sound starts is the point stated in the doc comment.

Inside a try block it resumes the context, decodes each distinct source once into a local map, then executes the commands in order. A start calls begin. A stop stops the voice at its time unless it ended and removes it. A ramp picks the gain or playback rate parameter, sets the current value at the start time, then schedules a linear or exponential ramp to the target at the end time, and updates the stored value. The catch block rethrows HostAskError unchanged and wraps any other error as unavailable with its message.

```mermaid
sequenceDiagram
participant Kernel
participant scheduleAudio
participant AudioContext
Kernel->>scheduleAudio: commands
scheduleAudio->>scheduleAudio: validate keys
scheduleAudio->>AudioContext: resume and decode
scheduleAudio->>AudioContext: start stop ramp
```

## The clock ask and use in the crate
Lines: 109-118

readAudioClock answers audio/clock. It throws unavailable without a context. If getOutputTimestamp exists and returns both contextTime and performanceTime, it returns the audio time and the wall time as performance.timeOrigin plus the performance time. Otherwise it falls back to currentTime and performance.now. Reading both at one instant lets the kernel align the audio and wall timelines.

The browser host wires scheduleAudio and readAudioClock to the kernel's host ask handlers. The ask types and HostAskError are defined in the shell-runtime package.
