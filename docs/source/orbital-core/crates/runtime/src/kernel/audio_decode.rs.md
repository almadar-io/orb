## What this file is for
Lines: 1-18
This small child module of the kernel answers the audio/decode operation. It turns encoded audio bytes, whether mp3, wav, flac, ogg, aac or mp4, into interleaved 32-bit float PCM samples. The header says the kernel answers it and a host does not, which matches the NOT_RUN list in os_host/mod.rs. The only import is the OsError and OsErrorKind pair from orbital_core_base.

Pcm is a pub(super) struct with the sample rate, channel count, frame count and the samples vector. Its fields are pub, but the struct itself is visible only to the kernel module, so the type cannot leak out of the crate's kernel.

The function decode appears twice, selected by the std feature through cfg attributes. Without std, it returns an unsupported error saying audio decode is not built into this kernel. With std, it does the work. Two definitions with the same signature under opposite cfg conditions is the standard way to give a feature-gated function a fallback, so callers need no cfg of their own.

```mermaid
flowchart LR
A[decode] --> B[std feature]
A --> C[no std stub]
B --> D[Pcm]
```

## Decoding with the symphonia crate
Lines: 19-100
The std version imports symphonia types inside the function body, so they are in scope only there. It wraps the bytes in a MediaSourceStream over a Cursor, copying them with to_vec. It then asks the default probe to detect the format, with gapless playback enabled through struct update syntax, and maps any error through the small invalid helper, which makes an Invalid OsError from anything that implements Display. Using map_err with a function name instead of a closure is possible because the helper takes the error by value.

It takes the default track, makes a decoder from the codec parameters, and loops over packets. An unexpected end of file ends the loop normally, and any other error returns. Packets from other tracks are skipped. Each decoded buffer gives a signal spec, kept once with get_or_insert, and a SampleBuffer of f32 copies the samples interleaved and extends one growing vector.

After the loop it requires a spec, converts the channel count to u16 with try_from and refuses zero channels. If a mono result is not wanted, or the input is already mono, it returns the samples as they are with the frame count equal to length divided by channel count. Otherwise it uses chunks_exact to take each frame and averages its channels with a sum divided by the width, producing one channel.

## How the crate uses it
Lines: 100-100
Other files in the kernel call decode when the audio/decode operation arrives and wrap the Pcm into the answer value. The operation is on the kernel-owned list in os_host, so no host answers it.
