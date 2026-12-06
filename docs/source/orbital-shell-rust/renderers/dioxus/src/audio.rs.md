## What this file is for
Lines: 1-68
This file is the native audio host of the Dioxus renderer. It turns audio asks that the kernel sends out into real sound on the desktop or a phone, using the rodio library. It sits in the Dioxus renderer crate of the Rust shell, next to audio_timeline, which it imports under the name timeline.

Two statics anchor the design. NEXT_SESSION is an AtomicU64 that hands out session ids, and COMMANDS is a OnceLock holding the sender half of a channel. A OnceLock is a cell that can be filled exactly once, safely from many threads, which makes it a good home for a lazily started singleton.

AudioPlay is a plain data struct that std-audio-cue resolves: a key, a source, a volume, a loop flag, a pool size and a fade length. The derive for Deserialize with rename_all camelCase maps the camel case wire names onto snake case fields, and a rename maps the loop key onto the field looping because loop is a Rust keyword. from_value and list_from_value take an optional reference to the core Value type and convert through JSON, returning Result so a malformed play becomes an error and not a panic.

AudioProps is what a mounted cue session passes down on every frame. PortAsk is an enum with one variant per audio host ask: PlaySound, StopSound, ChangeMusic, StopMusic, Schedule and Clock.

```mermaid
flowchart LR
A[AudioPlay] --> B[PortAsk]
C[AudioProps] --> D[Session]
B --> D
```

## Decoding an ask
Lines: 69-125
decode_port takes the operation name and a slice of Value arguments and returns a Result of PortAsk or AudioFailure. It matches on the operation string, and inside each arm it matches on the argument slice with slice patterns such as a one element pattern or an empty pattern. Slice patterns let a match check both the length and the shape of the arguments at once.

Each audio operation has its own strict rule. Play and change-music need one full AudioPlay. Stop-sound takes a non empty string key or nothing. Stop-music needs a finite non negative number, which becomes a rounded fade length in milliseconds. Schedule hands the whole argument list to timeline::decode_commands, and clock takes no arguments. Any other name gives an unavailable failure.

music_identity borrows a pair of string slices from the props, the key and the source of the music plan. Returning references with an elided lifetime shows borrowing without copying.

## Commands and the worker channel
Lines: 126-234
The private Command enum is the message type for a single worker thread: Sync, Gesture, HostAsk, Suspend, Resume and Close. HostAsk carries a oneshot Sender so the worker can answer the caller later. A oneshot channel is a channel that carries exactly one value.

suspend, resume and user_gesture are small public functions that send a command if the worker already exists. They ignore a send error with let _ because a stopped worker needs no action.

AudioFailure is the error type, with a static string kind and a message. It has two private constructors, invalid and unavailable, a From conversion from the timeline's Failure, and a Display implementation. The From trait is what lets the question mark operator convert error types automatically.

host_ask creates a oneshot pair and sends the ask to the worker. Schedule and clock asks start the worker themselves through commands, while other asks need an already mounted session. commands uses get_or_init to spawn a named thread running run_audio the first time and returns a clone of the sender.

```mermaid
sequenceDiagram
participant Caller
participant Channel
participant Worker
Caller->>Channel: host_ask
Channel->>Worker: Command HostAsk
Worker->>Caller: oneshot answer
```

## Sessions and what changes between frames
Lines: 235-345
AudioSessionHandle holds a session id and a sender. Its sync method sends the new props, and its Drop implementation sends Close, so unmounting a component tears down its audio automatically. Drop is the Rust destructor trait.

MusicFade, Voices and Session are the worker's private state. A Session keeps a music Sink, the entry volume, an optional fade, a map from key to Voices, an unlocked flag and the latest props. A Sink is rodio's handle to one playing stream.

The changes function compares the prior props with the next ones and returns a Vec of the private Played enum. Music plays when its identity differs from before. A cue plays only when cue_seq moved and the plan key is not empty. Session::new and Session::sync apply those changes, log failures with tracing and then call apply_levels.

## Playing music and effects
Lines: 346-516
change_music loads and decodes the new track with Decoder::try_from over a Cursor, wraps it in repeat_infinite, and starts the sink at volume zero. An empty key means stop. Any running fade is stopped, the old music becomes the outgoing sink of a new MusicFade, and the fade is later driven by tick. Errors are mapped into AudioFailure with map_err and a closure.

play_effect respects the mute flag, decodes the cue and finds or creates the Voices entry using the entry API. It drops finished sinks with retain, and when the pool is full a looping cue is skipped while a one shot evicts the oldest voice. unlock plays the autostart list once after a user gesture, which mirrors browser autoplay rules.

host_ask on the session matches on the decoded PortAsk. effective_volume multiplies the entry volume by the master volume and clamps it. apply_levels, pause and resume walk music, the fade and all voices, and resume shifts the fade start by the paused time so the fade continues where it stopped.

```mermaid
stateDiagram-v2
[*] --> Idle
Idle --> Fading : change_music
Fading --> Playing : tick done
Playing --> Fading : change_music
Fading --> Paused : pause
Paused --> Fading : resume
```

## Fade ticks and loading audio
Lines: 517-584
tick runs every loop turn. It computes progress from the elapsed time, lowers the outgoing sink and raises the incoming one, and stops the outgoing sink when progress reaches one. A paused fade is skipped.

music_stop builds an empty AudioPlay so that stopping music reuses the change_music path with a fade. load_audio returns a Vec of bytes from three kinds of source: an http or https address read with ureq, a file URL read with std::fs::read, or an app asset served by the Dioxus asset resolver. It returns a plain String error, which callers wrap into AudioFailure.

## The timeline source and the worker loop
Lines: 585-780
TimelineSource implements Iterator for f32 and rodio's Source trait, so the sample mixer from audio_timeline can be added to the output mixer. It renders blocks of 1024 frames at a time under one Mutex lock and hands them out one sample per call. The Source methods report channels, sample rate and no known length.

timeline_ask lazily creates the shared Mixer inside an Arc and Mutex and attaches it to the output stream. A clock ask returns the audio clock and the wall clock as a core Value. A schedule ask checks the commands, decodes each newly named source to PCM once, applies the commands, and then retains only the sources that were named.

run_audio is the worker loop. It owns the output stream, the session map and the timeline state. Each turn waits up to fifty milliseconds with recv_timeout, matches on the command, and then ticks every session. A Disconnected error ends the loop. Host asks that name a source trait must find exactly one matching session, otherwise the answer is an unavailable failure.

## Tests and how the crate uses this file
Lines: 781-895
The test module checks that plans decode from the std-audio-cue shape, that a cue plays only when its sequence number moves, that the port decodes the play, key and fade forms, that timeline asks decode and clock takes no argument, and that malformed asks are refused.

Other parts of the renderer, which are defined elsewhere, call AudioSessionHandle, host_ask, suspend, resume and user_gesture. The bin targets and components depend on these functions only through the public names, while the worker thread, Session and Sink handling stay private.
