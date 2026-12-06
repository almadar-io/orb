## What this file is for
Lines: 1-29
This module is a process-wide cache of asset bytes keyed by url, in the load group of the orbital-canvas-paint crate. It is the Rust counterpart of the web UI's image cache and its fetch step. The module doc states its contract: a cache entry is in flight, ready with bytes, or failed. Fetches run asynchronously so rendering never blocks, and callers ask for an asset every frame and skip the drawable until bytes are available, so nothing is drawn until loaded.

The doc also lists the transports. Browser urls use window fetch on wasm32, native http and https use the ureq crate behind the http Cargo feature, file urls and plain paths use the standard library read, and data urls are decoded inline with no thread. Dimensions are decoded lazily and full pixel decode happens later at GPU upload time. The imports show shared ownership: Arc for shared bytes, OnceLock for one-time static initialization, and RwLock for many readers or one writer. The constant NS is the log target name.

## Asset kind and the cache state
Lines: 30-88
AssetKind is a small Copy enum with Raster and Svg. Its classify function decides the kind once, from the declared content type or the url path extension, and never by looking at the bytes. It trims the part of the content type before any semicolon and lowercases it, using Option::map and as_deref to compare an Option of String against an Option of str. It then strips a query or fragment from the url by splitting on either character and checks for a dot svg suffix.

State is a private enum: InFlight, Ready holding an Arc of a byte slice plus its kind, and Failed. Arc makes cloning cheap, because it copies a pointer and bumps a counter instead of copying the bytes. Three statics follow. CACHE is a OnceLock holding an RwLock around a HashMap from url to State. DIMS caches decoded sizes, using a type alias called Dims to keep the type readable. GENERATION is an AtomicU64 counter. The functions cache and dims return a static reference, creating the map on first use with get_or_init and Default::default. The generation function reads the counter with Acquire ordering, which pairs with the Release increments elsewhere so a reader that sees a new number also sees the cache update.

```mermaid
stateDiagram-v2
[*] --> InFlight : ensure_asset
InFlight --> Ready : fetch ok
InFlight --> Failed : fetch error
[*] --> Ready : data url
```

## Scheduling fetches
Lines: 90-193
ensure_asset is idempotent. It returns early for an empty url, then takes a read lock to check whether the url is known, drops the lock by ending a block, takes the write lock, and checks again. That double check avoids a race where two threads both pass the read check. For a data url it decodes immediately, stores Ready or Failed, bumps GENERATION, and returns. Other urls are marked InFlight, the lock is dropped with an explicit drop call before spawning, and spawn_fetch runs.

spawn_fetch has two versions chosen by cfg on the target architecture. The native one spawns an OS thread with a move closure, which takes ownership of the url String, calls fetch and then complete_fetch. The wasm one uses spawn_local with an async block. complete_fetch converts a Result into a State, logs through tracing with the NS target, writes it into the cache and increments the generation. fetch_browser, compiled only on wasm32, is an async function that uses the question mark operator with map_err at every step to turn browser errors into strings.

## Registering, status queries and failure
Lines: 195-245
register_asset stores bytes that arrived inside another asset, such as an image embedded in a glb file, under a key, so renderers resolve them like fetched urls. The tests in the map crate call it. faces_loading asks every theme face url from orbital_canvas_base first with for_each and then reports whether any is still InFlight using matches, a macro that tests a value against a pattern.

pending counts in flight entries by filtering the map values. image_failed is true when the fetch failed or when a cached decode result is Some of None, which is the way Option::is_none is passed as a function to is_some_and. fetch_failed reports only a transport failure.

## Decoding data urls
Lines: 247-301
percent_decode walks the bytes of a string with a while loop, and on a percent sign reads two hex digits with s.get and a range, parsing them with from_str_radix. Errors are plain Strings. base64_decode is a hand-written decoder that keeps a bit accumulator: for each non-whitespace byte it maps the character to a six-bit value with a match using range patterns, accepting both the standard and url-safe alphabets, shifts, and pushes a byte whenever eight bits are ready. An equals sign stops the loop with break.

decode_data_url is public. It strips the data prefix, splits at the first comma with split_once, reads the optional mime from the first semicolon part, checks for a base64 flag with any, and decodes the payload accordingly. It returns the Fetched alias, a tuple of bytes and an optional content type.

## Reading the cache and the fetch transport
Lines: 303-378
asset_bytes calls ensure_asset and then returns Some of a cloned Arc only for a Ready state, otherwise None. asset_kind does the same for the kind. image_info returns the decoded width and height, checking the dims cache first, then fetching bytes, then either asking crate::svg::intrinsic_size or decoding with the image crate's ImageReader and into_dimensions. The question mark on an Option returns None while a fetch is in flight, and failures are cached as None while in flight is not, so the caller retries next frame.

fetch, compiled only off wasm32, is the one place where native transports live. For http urls it uses ureq if the http feature is on, with nested cfg blocks, and otherwise returns an error naming the disabled feature. All other urls strip an optional file prefix and call fs read.

## The tests
Lines: 380-563
The test module covers face loading with a Unix fifo, a png round trip through a file url, svg classified by extension, svg bytes under a different extension staying raster, data urls in base64 and percent form with bad ones failing, the classify rules, idempotent ensure_asset on a missing file, and complete_fetch bumping the generation. A helper wait_bytes polls with sleeps because fetches run on threads.

The rest of the crate and its hosts use this cache for every image, atlas and model: the map crate registers and reads assets here, and renderers watch generation to know when to rebuild.
