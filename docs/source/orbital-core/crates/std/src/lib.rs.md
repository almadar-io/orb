## What this file is for
Lines: 1-18
This crate is a shim that makes standard library paths work on a bare-metal build. The other crates in orbital-core write paths that begin with std. When the std feature is off, each crate aliases this crate as std, so those paths resolve to core, alloc and hashbrown without a second spelling at every call site. The header says only re-exports live here. Anything the platform must supply, such as a clock, entropy or locks, belongs to the base crate's seam instead.

The attribute no_std says the crate does not link the standard library. extern crate alloc pulls in the allocation crate, which gives Vec, String, Box and Arc to targets that have a heap but no operating system. The next lines use pub use to re-export items. Re-exporting makes a name available at this crate's path, so a path like std::vec resolves here. The first group comes from alloc, such as format, borrow, boxed, fmt, rc, slice, str, string and vec. The second group comes from core and includes cell, cmp, iter, mem, ops, option, result and time. A third list re-exports macros such as assert, matches and write.

## Collections and sync
Lines: 19-36
The collections module re-exports everything from alloc collections, then takes HashMap and HashSet from hashbrown, because the real standard HashMap needs a random source from the operating system. Nested modules hash_map and hash_set mirror the standard paths, and hash_map exposes hashbrown's DefaultHashBuilder under the name RandomState so code that names std hash_map RandomState still compiles. A module is a namespace, and glob re-exports with star bring in all public items.

The sync module offers Arc and Weak from alloc and the atomic module from core. The standard library's Mutex and RwLock are absent, consistent with the header saying locks are a platform seam.

```mermaid
flowchart LR
A[std paths] --> B[This crate]
B --> C[core]
B --> D[alloc]
B --> E[hashbrown]
```

## The prelude and RemEuclid
Lines: 38-76
The prelude module has a v1 submodule which mirrors the standard prelude names, so a crate can write a glob import of std prelude v1 under the cfg and get ToOwned, Box, String, ToString, Vec and the format and vec macros. It also re-exports num_traits Float, which supplies float methods such as floor and sqrt from libm, since core does not define those on floats.

RemEuclid is a trait with one method, rem_euclid, because core lacks the inherent f64 and f32 versions. A trait is a set of methods a type can implement. The impl blocks for f64 and f32 compute the plain remainder and, if it is negative, add the absolute value of the divisor, which is the standard definition of the Euclidean remainder. The sibling crates bring this in through the prelude so that calls like x.rem_euclid(y) work unchanged.

## How the crate uses it
Lines: 76-76
Every orbital-core crate that must build without std aliases this one as std, so the rest of the workspace keeps ordinary std paths in its source. The aliasing is set up in the other crates' manifests and cfg lines, which are defined elsewhere. Several of those crates, such as the sidecar store and the render report, start with a cfg that imports std prelude v1, and that import resolves to the prelude module in this file.

```mermaid
classDiagram
RemEuclid <|-- f64
RemEuclid <|-- f32
RemEuclid : rem_euclid
```
