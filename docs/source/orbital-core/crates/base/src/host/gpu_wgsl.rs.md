## What this file is for
Lines: 1-31
This module does a static check of WGSL shader source with the naga library. It returns either the error text naga renders, or the list of bindings a valid module declares. It sits in the host part of the base crate of orbital-core. The imports bring in naga's validator, capabilities, address spaces and type information.

Three types describe what a module binds. WgslBufferKind is an enum of Uniform, StorageRead and StorageReadWrite. WgslResource is an enum whose variants are either a Buffer carrying a kind, a Texture, or a Sampler; a variant that holds data is how Rust expresses a tagged union. WgslBinding is a struct with the group and binding numbers, the resource and the names of the entry points that use it, because an automatic pipeline layout holds exactly the bindings its entry points use. All derive Debug, Clone and PartialEq.

```mermaid
classDiagram
WgslBinding --> WgslResource : resource
WgslResource --> WgslBufferKind : Buffer
```

## Checking and listing bindings
Lines: 33-66
check_wgsl parses and validates the source, then walks every global variable of the module. A let-else with continue skips globals that have no binding. A match on the global's address space decides the resource: uniform is a uniform buffer, storage with the store access flag is read-write, other storage is read only, and a handle is a sampler or a texture depending on the type's inner form. A match arm with an if guard and a catch-all arm with continue handle the other spaces.

For each binding it collects the names of the entry points that touch the global, by enumerating entry points and keeping those where the usage info for the handle is not empty. The result is a Vec of WgslBinding or a String error, using the question mark operator on validate.

## Validation profiles
Lines: 68-83
check_wgsl_portable validates against empty capabilities, which means only what every host can run, including the WebGL2 fallback, and returns only the error text. validate is the private shared function: it parses with naga's front end, renders any parse error against the source with emit_to_string, and runs a Validator with all validation flags and the given capabilities. map_err converts each library error into the rendered String.

```mermaid
sequenceDiagram
participant Caller
participant check_wgsl
participant validate
participant naga
Caller->>check_wgsl: source
check_wgsl->>validate: source, capabilities
validate->>naga: parse and validate
naga->>validate: module and info
check_wgsl->>Caller: bindings or error text
```

## Tests and how the crate uses it
Lines: 85-117
The tests use a shader with a cube-array texture, which the full profile accepts but the portable profile refuses, a plain fragment shader that both accept, and a broken module that must give a non-empty error.

The code that handles shader creation for the gpu operators calls these functions to reject bad shaders and to learn the bindings; those callers are defined elsewhere.
