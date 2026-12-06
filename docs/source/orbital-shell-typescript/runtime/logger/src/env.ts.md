## What this file is for
Lines: 1-13
This small file reads environment variables in a way that works in Node, Vite, Webpack or Docusaurus, and plain browsers. It is the first file of the logger package's source. The header explains a deliberate choice: it never touches import.meta, because esbuild's optimizer inlines indirect eval forms back to the raw import.meta token, which then breaks Webpack's static parse with an error about using import.meta outside a module.

## The environment snapshot
Lines: 8-13
A module-level constant named ENV is a Record from string to string or undefined. It holds process.env when typeof process is not undefined and process.env exists, else an empty object. The typeof check is the safe way to test for a global that may not be declared, since reading an undeclared name directly would throw. envGet returns the value for a key, or for the same key with a VITE_ prefix, using the nullish coalescing operator, so Vite-style variables work too.

```mermaid
flowchart LR
A[process env] --> B[ENV record]
B --> C[envGet]
```

## nodeEnv
Lines: 15-27
nodeEnv returns the build's declared mode. The comment says the literal process.env.NODE_ENV member is spelled out so every bundler's define replaces it, and a browser bundle has no process, so the access sits inside try and catch; a thrown error leaves the value undefined. The function then returns the declared mode, else envGet of NODE_ENV, else the string development.

```mermaid
flowchart LR
A[process.env.NODE_ENV] --> D[nodeEnv]
B[envGet] --> D
C[development] --> D
```

## How the package uses it
Lines: 27-27
The logger file calls nodeEnv and envGet to set the initial level, the namespace filters and the output format, and the timing file calls nodeEnv to decide whether profiling is on. The file is not exported from the package index.
