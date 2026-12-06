## What this file is for
Lines: 1-61
This module is the native answer to the audio/schedule and audio/clock asks. It has no sound device in it. A host feeds decoded sources in and pulls interleaved frames out, so every rule can be tested without a speaker. The web host has a twin written in TypeScript, as the header comment says.

The data model comes first. Curve and Param are small enums with Copy, which means a value can be duplicated by a plain bit copy without moving ownership. Command is an enum whose variants carry named fields: Start, Stop and Ramp. Each variant holds a key and its times in seconds as f64. Failure is a struct with a static string kind and an error message, and the private constructor invalid builds the common case. The number helper reads one named field from a JSON map as a finite f64, using Option combinators.

```mermaid
flowchart LR
A[decode_commands] --> B[Command]
B --> C[Mixer]
C --> D[render]
```

## Decoding commands
Lines: 62-135
decode_commands takes a slice of serde_json values and returns Result of a Vec of Command or a Failure. The one argument must be a list. The function walks it with enumerate, building a place string such as command 0 for error messages.

Each entry must be a record with exactly one key, start, stop or ramp, and its body must be a record with a non empty key. A match on the name then reads the fields for each command. Ramp reads a param and curve by matching on optional string slices, and reads value, at and endAt as a tuple of options matched in one pattern. Start requires a source and numeric at, offset, rate and gain, while duration is optional and may be null. The question mark operator on ok_or_else returns early with a Failure.

sources returns the distinct source strings in first use order, which is what the host must decode before anything plays.

## Pcm and automation
Lines: 136-196
Pcm holds decoded samples as an Arc of Vec of f32, plus channels and rate. Arc is an atomically reference counted pointer, so cloning a Pcm shares the sample buffer instead of copying it. The private frames method divides the sample count by the channel count.

Segment and Automation describe a value over time. An Automation has a base, the current target and a list of segments. The ramp method pushes a segment that starts from the previous target, so a second ramp begins where the first one ends. The at method walks the segments in order and returns the value at a time. It handles a ramp that has ended or has zero length, an exponential curve through powf when both ends are positive, and a linear curve otherwise. Match guards on an enum arm do that choice.

## The Voice and the Mixer
Lines: 197-329
Voice is one playing source: its pcm, a start time on the clock, a fractional read position, an end frame, an optional stop time, gain and rate automations and an ended flag. Mixer owns the sample rate, the channel count, a frame counter, a HashMap of voices by key and a Vec of tails, which are voices that were stopped or replaced but still play until their stop time.

new clamps rate and channels to at least one. clock divides frames by rate. check walks the commands against the keys that are known, and refuses a stop or ramp for a key nobody started, before anything plays. It borrows string slices into a Vec so no strings are copied.

apply calls check, confirms every started source was decoded, and then applies each command. A start for an already playing key moves the old voice to the tails with a stop time. A stop does the same. A ramp adds a segment to a still live voice. The expect calls mark conditions that were checked just before.

render adds the next frames into a caller buffer. For each frame it calls mix on every voice, chaining the voices map values with the tails through an iterator chain, then advances the clock and drops finished tails with retain.

```mermaid
stateDiagram-v2
[*] --> Waiting
Waiting --> Playing : time reaches start
Playing --> Ended : stop_at or end of source
Ended --> [*]
```

## Mixing one voice
Lines: 330-399
mix handles one voice for one output frame. It returns early before the start time or when ended, and marks the voice ended at its stop time or end position. The local closure sample reads two neighbouring frames and interpolates linearly, which is how a source at another sample rate is resampled onto the output clock.

Three channel cases follow: a mono source is copied to every output slot, a mono output takes the mean of the source channels, and otherwise each channel maps across with the last channel reused. The read position then advances by the rate automation times the ratio of source rate to output rate.

data_url_bytes decodes a base64 data URL by hand. It strips the prefix, splits at the comma, checks the head ends with the base64 marker, and accumulates six bit groups in a u32 buffer using byte range patterns in a match. It returns None for anything else, and an Option return is how the function says not applicable.

## Tests and how the crate uses this file
Lines: 400-614
The tests build tiny mixers at a rate of ten frames per second so the expected sample vectors can be written by hand. They cover start offsets and durations, rate changes, resampling, replacing a key, stops, linear ramps, chained ramps, unknown keys, undecoded sources, ended voices, the clock, stereo and mono, decoding of the three commands and refusal of malformed asks, and data URL decoding.

In the crate, audio.rs imports this module as timeline. It wraps the Mixer in an Arc and Mutex, feeds it to rodio as a Source, and answers audio/schedule and audio/clock through decode_commands, check, apply, sources, clock and data_url_bytes.
