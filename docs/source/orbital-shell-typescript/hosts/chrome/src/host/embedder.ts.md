## What this file is for
Lines: 1-17
This file is the on-device text embedder behind the browser/embed effect. The header says the host injects the library, which the Chrome extension shell does with transformers.js, so the browser entry stays dependency-free. The file imports the OnDeviceEmbedderPort type from the core package, and cancelled and isAborted from errors.js, and re-exports the port type with export type.

FeatureExtractor is a function type that takes an array of texts and an options object whose pooling is the literal mean and normalize is the literal true, and returns a Promise of an object with a tolist method returning an array of number arrays. It describes a feature-extraction pipeline as transformers.js returns it, without importing that library. TransformersEmbedderOptions has an optional prefix, which the comment says is prepended to every text because e5 models expect a query prefix.

## The embedder
Lines: 18-36
transformersEmbedder takes a load function and options, with an empty object as the default value of options. It returns an OnDeviceEmbedderPort, an object with an async embed method taking texts and an abort signal.

The first thing embed does is check whether the signal is aborted and throw cancelled if so. It then uses the logical nullish assignment operator ??= to start loading only once: if loading is undefined, it calls load and attaches a catch handler that resets loading to undefined and rethrows. The doc comment says a failed load is retried on the next call, and this reset is how: the failed promise is not cached. After awaiting the extractor it checks the signal again, because the load may have taken a while, then maps each text with the prefix and calls the extractor with mean pooling and normalization, and returns output.tolist().

```mermaid
stateDiagram-v2
[*] --> NotLoaded
NotLoaded --> Loading : first embed
Loading --> Ready : load ok
Loading --> NotLoaded : load failed
Ready --> Ready : embed
```

The closure keeps loading private, so all calls through one embedder share a single load. The host index re-exports transformersEmbedder and the option types, and the extension shell passes the real transformers.js loader. The kernel validates requests and shapes results; this port only turns texts into vectors.

```mermaid
sequenceDiagram
Kernel->>Embedder: embed texts signal
Embedder->>Pipeline: load once
Pipeline-->>Embedder: extractor
Embedder-->>Kernel: number arrays
```
