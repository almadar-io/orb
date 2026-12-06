## What this file is for
Lines: 1-1
This file answers the os video-decode host ask on the web. It imports HostAskError from shell-runtime's host module, which is the error type a host uses to tell the kernel that an ask could not be answered.

## Types
Lines: 3-25
VideoDecodeConfig holds what the ask configures the decoder with: a codec string, a description as a Uint8Array over an ArrayBuffer, and the coded width and height. DecodedFrame holds the data as a string, since frames are returned as base64 text, plus width, height and a timestamp, and its comment says the data is RGBA with rows from top to bottom. VideoDecodeStream is the open decoder: the size it decodes at, a feed function that queues a sample with data, timestamp and a key flag, and a close function.

```mermaid
classDiagram
VideoDecodeStream --> DecodedFrame : produces
VideoDecodeStream --> VideoDecodeConfig : opened with
```

## toBase64
Lines: 27-31
toBase64 turns bytes into base64 text. It builds a binary string in chunks of 0x8000 bytes, because spreading a very large array into String.fromCharCode as arguments would overflow the call stack. Each chunk comes from subarray, which is a view and not a copy, and the whole string is passed to btoa.

## openVideoDecode
Lines: 33-66
openVideoDecode is async and takes a config, an onFrame callback and an onError callback. It throws a HostAskError with the code unavailable when VideoDecoder or OffscreenCanvas does not exist, when isConfigSupported says the codec is unsupported, or when no 2D context can be created. The context is requested with willReadFrequently since pixels are read back. The decoder's output callback resizes the canvas if the frame size changed, draws the frame, reads its timestamp, closes the frame to release its memory, and reports an object with the pixel data as base64, the size and the timestamp. The error callback forwards the message.

## The returned stream
Lines: 57-66
After configure, the function returns an object. feed creates an EncodedVideoChunk of type key or delta and passes it to decode. close checks that the decoder's state is not already closed before calling close, which avoids an exception. The kernel's host answer code, defined elsewhere, calls openVideoDecode and relays each frame to the program.

```mermaid
sequenceDiagram
participant Host
participant Stream as VideoDecodeStream
participant Decoder as VideoDecoder
Host->>Stream: feed sample
Stream->>Decoder: decode chunk
Decoder-->>Host: onFrame RGBA
Host->>Stream: close
```
