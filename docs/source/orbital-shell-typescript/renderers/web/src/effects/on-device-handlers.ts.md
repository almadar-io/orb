## What this file is for
Lines: 1-11
This small file builds the effect handlers for on device model calls in the browser. The runtime has two effects, browserPrompt and browserEmbed, which ask a model that runs on the user's device to answer a prompt or compute embeddings. This file wires them to a host's ports and lives in the effects folder of the web renderer.

The imports are the OnDeviceModelPorts type from @almadar/core, the functions promptOnDevice and embedOnDevice from the shell-runtime package, and the EffectHandlers type from the runtime types. All three come from other packages and are defined elsewhere.

The function onDeviceHandlers takes ports that may be undefined and returns a Pick of EffectHandlers with only the two keys browserPrompt and browserEmbed. Pick is a TypeScript utility type that builds a type from selected keys of another. The returned object holds two arrow functions that forward their arguments, including an abort signal, to the shell-runtime functions along with the ports. The doc comment says that absent ports answer unconfigured, which happens inside those functions, not here.

```mermaid
flowchart LR
A[OnDeviceModelPorts] --> B[onDeviceHandlers]
B --> C[browserPrompt]
B --> D[browserEmbed]
```

A host that builds its effect handler set spreads the result into the full handlers object. That code is defined elsewhere.
