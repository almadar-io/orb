## What this file is for
Lines: 1-21
This module resolves a behavior package's sidecar file, a large data file named in a lock entry, into a content-addressed cache. A lock entry always resolves to a path named by the file's sha256 under the cache folder, and a missing file is downloaded and verified. The module comments say the rule comes from a document on behavior packages. It sits in the runtime crate's stores folder.

The network is not touched here. The SidecarFetcher trait is a one-method interface: fetch takes a url and a mutable reference to a dyn Write sink and returns Result of unit or a String. A trait is a set of methods a type promises to provide, so the caller supplies the real downloader and tests supply a fake. The doc comment requires the error text to never contain the url, because urls can carry tokens. Imports include the sha2 hasher, the thiserror derive, and LockedSidecar and url_host from the base crate, which are defined elsewhere.

## Errors and the hashing writer
Lines: 22-65
SidecarError is an enum with the derive Error from thiserror. Each variant has an error attribute holding a format string that names its fields. FetchFailed carries package, version, path, sha256, host and reason. HashMismatch carries the expected sha256 and byte count and a detail. Both messages start with a stable code word so callers and tests can match them.

HashingWriter is a generic struct over any W that implements Write. It wraps an inner writer and feeds every written byte into a Sha256 hasher while counting bytes. Its Write implementation writes to the inner writer first, hashes only the first n bytes that were actually accepted, using a slice, and adds n to the counter. The hash is therefore computed while streaming, with no second pass over the file. The small hex function turns bytes into lowercase hex with a format string that pads to two digits.

```mermaid
flowchart LR
A[SidecarFetcher] -->|bytes| B[HashingWriter]
B --> C[BufWriter]
B --> D[Sha256]
C --> E[Temp file]
```

## ensure_sidecar
Lines: 67-144
ensure_sidecar is the public entry point. It takes the package name, version, a LockedSidecar and a fetcher behind a trait object reference, and returns a PathBuf or a SidecarError. An expect attribute silences a clippy warning about a large error type and gives the reason, namely that the unboxed layout is the public API.

It first defines two closures, mismatch and fetch_failed, that build the two error variants from borrowed context. A closure captures variables from its surrounding function. fetch_failed gets the host through url_host and replaces any occurrence of the url inside the reason with a redacted marker, so a leaky fetcher cannot expose a token.

If the cache path exists and its length equals the expected bytes, the function returns it without fetching. If the size is wrong, it deletes the file and reports a mismatch. On a miss it creates the parent directory, creates a temp file, wraps it in a BufWriter inside a HashingWriter, and calls the fetcher. The result chains map_err and and_then so a flush error also becomes FetchFailed. Destructuring the HashingWriter then gives back the hasher and the count, and the buffered writer is dropped. After that the digest and length are compared to the lock. On any failure the temp file is removed. On success fs::rename moves the file into place, which is atomic on one filesystem, so no reader ever sees a partial file.

## The temp path and the tests
Lines: 146-343
temp_path builds a sibling file name by appending the process id and a tmp suffix to the cached file name, using OsString, the platform string type for file names. Different processes therefore never write the same temp file.

The test module is compiled only under cfg test. TempDir is a guard struct that removes its folder in its Drop implementation, so cleanup runs when the value goes out of scope. Fake implements SidecarFetcher and counts calls in a Cell, which allows changing a value through a shared reference. The tests check that a cache hit does not fetch, that a miss stores the file exactly once, that a second call is a hit, that a wrong hash or wrong length leaves no file, that a truncated cached file is deleted, that a failure names the path, sha and host but never the token, and that url_host drops path, query and user info.

## How the crate uses it
Lines: 343-343
The rest of the runtime calls ensure_sidecar when it loads a locked behavior package, passing a fetcher built by the host that has network access. Keeping the fetcher a trait keeps this crate free of network code. Where the lock is parsed and who calls this function are defined elsewhere.

```mermaid
stateDiagram-v2
[*] --> CheckCache
CheckCache --> Ready : size matches
CheckCache --> Failed : size wrong
CheckCache --> Download : absent
Download --> Verify : bytes streamed
Verify --> Ready : hash and size match
Verify --> Failed : mismatch or fetch error
```
