## What this file is for
Lines: 1-14
This file implements the web side of the os/audio-in host ask: it opens the microphone and hands about 100 milliseconds of audio at a time to a callback as base64 text. It imports HostAskError from the shell-runtime kernel host module, which is how an ask reports a refusal.

AudioInRequest has a sample rate and a channel count. AudioInStream is what comes back: the rate and channel count the device actually gave, and a stop function.

## The worklet source
Lines: 16-23
WORKLET is a template string holding JavaScript source for an audio worklet. An AudioWorkletProcessor runs on the browser's audio thread. This class, OrbitalPcmTap, reads the first input in its process method and, when it has samples, posts a copy of every channel's array to the main thread with port.postMessage. It returns true to stay alive. registerProcessor names it orbital-pcm-tap. The code is a string because it must be loaded as a separate module.

## Encoding helpers
Lines: 25-47
toBase64 turns bytes into base64 text in chunks of 0x8000, spreading each subarray into String.fromCharCode and then calling btoa on the joined string. Chunking avoids a too-large argument list.

pcm16 takes blocks of channel arrays and a channel count. It sums the frame counts with reduce, allocates a DataView over a new ArrayBuffer sized frames times channels times two bytes, and loops over blocks, samples and channels in order, which interleaves the channels. Each sample is clamped to the range minus one to one, with a missing channel falling back to the first, and written with setInt16 little-endian: negative values scale by 0x8000 and positive by 0x7fff. It returns a Uint8Array view of the buffer.

```mermaid
flowchart LR
A[microphone] --> B[worklet tap]
B --> C[pcm16]
C --> D[toBase64]
D --> E[onFrame]
```

## Opening the microphone
Lines: 49-93
openAudioIn is async and returns a promise of AudioInStream. If navigator, getUserMedia or AudioContext is missing, it throws a HostAskError with code unavailable. It requests the stream with the channel count and sample rate. A failure is classified: a DOMException named NotAllowedError or SecurityError becomes denied, anything else unavailable, with the error's message.

It creates an AudioContext at the requested rate, makes a Blob URL from the worklet source, loads it with addModule and revokes the URL. It connects the media stream source to an AudioWorkletNode with an explicit channel count. The batch size is a tenth of the real sample rate. A message handler pushes each block into pending, adds its frame count, and when enough is gathered, sends one base64 chunk to onFrame and resets.

The returned stop function flushes what is left, clears the handler, disconnects both nodes, stops every media track and closes the context, with void to ignore the promise. The caller is the web host's answer to the os/audio-in ask, which is defined elsewhere.
