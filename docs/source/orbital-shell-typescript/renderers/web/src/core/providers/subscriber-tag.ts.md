## What this file is for
Lines: 1-12
This file gives a bus listener a readable identity for debug logs. The event bus provider asks for a tag when a listener subscribes, and the tag shows up in the per listener emit lines, so a developer can tell which anonymous callback reacted to an event.

It imports isLogLevelEnabled from @almadar/logger and the BusEventListener type. TAG_READERS is a tuple of the two bus namespaces whose debug lines print a tag, declared with as const. subscriberTag returns a string or undefined. Its first line returns undefined unless some reader namespace logs at DEBUG, because capturing a stack costs time on every subscription and is wasted if nobody reads it. The some method on an array checks the condition with a closure.

```mermaid
flowchart LR
A[TAG_READERS] --> B[subscriberTag]
C[isLogLevelEnabled] --> B
```

## Finding a name
Lines: 13-32
The first choice is the function's own name. The listener is cast to an object with an optional name field, a narrow type assertion, and a name is used when it is a non empty string other than the generic word listener. Names survive bundling when the source declares a named function.

Otherwise the code builds an Error, reads its stack string and splits it into lines, skipping the first two. It trims each line, skips lines from the provider, the hook or this file, and extracts a source file name with an optional line number using a regular expression with a capture group for the file and one for the line. If no match is found it returns the first 120 characters of the raw line, and if every line is skipped it returns unknown.

The EventBusProvider in this folder calls subscriberTag from its on and onAny functions and stores results in a WeakMap.
