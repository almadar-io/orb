## What this file is for
Lines: 1-23
This file plays sound for the game-audio-cue pattern. It imports AVFoundation, Apple's audio and video framework. The doc comment on the first type says a sound plan has already been resolved by a std audio cue, and the host plays it as given. So the shell does not decide what to play, it only plays what the program says.

The private struct AudioPlay is Codable and Equatable and holds a key, a source, a volume, a loop flag, a poolSize and fadeMs. Codable lets it be decoded from JSON, and Equatable lets the code compare two plans.

The private generic function decodePlan takes an optional AnyCodable and a type, encodes the value with JSONEncoder and decodes it with JSONDecoder. A generic parameter T with the Decodable bound lets one function decode both a single plan and an array. On failure it logs with NSLog and returns nil, inside a do and catch block.

## The audio driver state
Lines: 25-68
AtomAudioDriver is a final class that conforms to ObservableObject. A class is used because it owns players and timers with a lifetime. Its private nested struct CueVoice groups an AVPlayer, a notification observer and the plan. The fields hold a dictionary of cue pools by key, the music player and its plan, a fade timer, the player being faded out, the previous cue sequence and music plan, and flags for synced, unlocked, suspended and muted, plus a master volume.

The method sync takes the new props. It reads muted and volume, decodes autostart, cueSeq, musicPlay and cuePlay. It changes music on the first sync or when the music plan differs from the previous one. It plays a cue only when the sequence number changed since the last sync and the cue has a key, so repeated renders do not replay a sound. After that it records the new values, plays the autostart list once if not muted, and applies volumes. The cue is a number that the kernel bumps each time, a counter-based edge trigger.

```mermaid
flowchart LR
A[sync] --> B[changeMusic]
A --> C[play cue]
A --> D[applyVolumes]
```

## Playing cues
Lines: 70-110
The private function source turns a path into a URL, using it directly if it has a scheme and otherwise resolving it inside the app bundle. The function level returns zero when muted or suspended, else the entry volume times the master volume, capped at one.

The function play keeps a pool of players per key. If the pool is full it either drops the new sound for loops or removes and pauses the oldest voice. It creates an AVPlayerItem and AVPlayer, sets the volume, and registers a NotificationCenter observer for the end of playback. The observer closure captures self and the player weakly, written in square brackets, to avoid retain cycles, and uses guard let to unwrap them. When the sound ends, a looping cue seeks to zero and plays again, and a one shot is removed with removeCue. The new voice is appended to the pool.

```mermaid
sequenceDiagram
participant Driver as AtomAudioDriver
participant Player as AVPlayer
participant Center as NotificationCenter
Driver->>Player: create and play
Player->>Center: item ended
Center->>Driver: remove or loop
```

## Music and fades
Lines: 112-182
The function clearFade stops the timer and pauses the outgoing player. The function changeMusic stops any fade, detaches the old observer, and either fades out when the new plan has no key or source, or creates an incoming player that loops by seeking to zero at the end. Without a fade time the old player is paused and the new one gets its level. With a fade, the incoming volume starts at zero and a repeating Timer every 0.05 seconds computes the fraction of elapsed time from the system uptime, raising the incoming volume and lowering the outgoing one until the fraction reaches one.

The function fadeOut does the same for the outgoing player alone, or pauses at once when there is no fade or the driver is suspended. The function applyVolumes sets the music volume unless a fade is running and sets volume and mute on the music and all cue voices.

## Lifecycle, the view and the renderer
Lines: 184-246
The methods suspend, resume and close handle app lifecycle. Suspend sets the flag, stops fades and pauses everything. Resume plays again and reapplies volumes. Close stops all players, removes observers, clears the pools and resets the memory so the next sync starts fresh. The deinit calls close, so releasing the driver releases the audio.

GameAudioCueAtomView owns the driver with StateObject, which keeps one instance for the view's life, and reads the scenePhase environment value. Its body is an invisible zero-size Spacer, hidden from accessibility, with modifiers that sync on appear and when props change, suspend or resume when the scene phase leaves or enters active, and close on disappear. Comparing props with onChange needs AnyCodable to be Equatable, which is defined elsewhere. GameAudioCueRenderer wraps it in AnyView for the registry.

```mermaid
stateDiagram-v2
[*] --> Active
Active --> Suspended : scene inactive
Suspended --> Active : scene active
Active --> Closed : onDisappear
```
