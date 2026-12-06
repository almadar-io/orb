## What this file is for
Lines: 1-16

This is the Vite configuration of the generated client. It imports defineConfig and loadEnv from vite, the React plugin and the path module.

CHUNKS is a constant typed as a ReadonlyArray of readonly tuples, each pairing a chunk name with a list of path markers: kernel, react and firebase. The readonly modifiers forbid mutation at the type level. manualChunk takes a module id and loops over the table with array destructuring; if any marker is contained in the id it returns the chunk name, else undefined, which lets Rollup decide. Splitting these big libraries gives stable, cacheable files.

## The config function
Lines: 18-41

defineConfig receives a function of the mode and returns an object. The env directory is two levels up, the project root, where orb compile writes the .env file with VITE_API_URL or VITE_SERVER set to none. loadEnv reads it, the backend URL defaults to a local address on port 3030, and the websocket URL is derived with two string replaces.

The resolve section defines aliases for the design system, the source folder, generated code, pages and shared package paths. The dedupe list names packages that carry React context or a global registry, so only one copy of each is bundled even when workspace links resolve their own.

## Server and build
Lines: 43-74

The dev server listens on all hosts at port 5173 and proxies the api path to the backend, and the ws path to the websocket URL with ws enabled. The build writes to dist, with source maps only in development mode. Rollup input has three entries: the main index.html, the native sign-in page and the push worker source. The output option sets manual chunks and an entryFileNames function that gives the push worker a fixed name at the site root so it can control the whole site, and hashed names to everything else.

```mermaid
flowchart LR
A[index html] --> D[Rollup]
B[native sign in] --> D
C[push worker] --> D
D --> E[dist]
```

## Test settings
Lines: 76-81

A test section sets the jsdom environment and global test functions for the test runner. The function returns the config object.

## How the template uses it
Lines: 81-81

Vite reads this file for dev and build, and the proxy and env directory depend on the files the compiler writes. The entries it names are other files in this template.
