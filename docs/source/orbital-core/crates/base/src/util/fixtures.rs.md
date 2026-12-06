## What this file is for
Lines: 1-41
This module loads the conformance fixture sets of the @almadar/core package, read from the installed core. The header says the package.json field orbLanguage.fixtures names the directory, the same package the language data comes from. There is one owner for every consumer: this crate's gates, other crates' wire tests and the server verification pass all read through here and never use their own path. Fixtures load once, and a missing or malformed set panics naming the file, because callers run where core is installed.

EventWireCase describes one fixtures/events-wire case directory, holding a name and a vector of file name and content pairs. file looks a file up by name with iter, find and map, returning an optional string slice. request and response return the two files every case has and panic with a clear message through unwrap_or_else if one is absent, because a case without them is a broken fixture and not a runtime condition.

## Loading from disk
Lines: 42-96
Fixtures is a private struct with the case list plus five text blobs: theme tokens, quote cases, quasiquote cases, behavior apply cases and binding path cases. Each blob is the raw JSON text, so each test parses it as it needs.

read wraps fs::read_to_string and panics with the path on failure. sorted_entries lists a directory, keeps only entries that are directories or only .json files depending on a flag, and sorts them so test order is stable. It chains filter_map, filter and collect over an iterator of Results, discarding entries that cannot be read. load walks events-wire, builds an EventWireCase per directory, and reads the five fixed files.

```mermaid
flowchart LR
A[installed_fixtures_dir] --> B[load]
B --> C[Fixtures]
C --> D[OnceLock cache]
```

## Finding the directory and caching
Lines: 97-117
installed_fixtures_dir asks crate::language_data, defined elsewhere, for the root of the installed core, reads its package.json as a serde_json::Value, and indexes orbLanguage and fixtures. If the field is missing it panics with the root path. It joins the relative path onto the root.

fixtures holds a static OnceLock<Fixtures> inside the function and calls get_or_init, so the first caller loads the files and every later caller gets the same &'static reference. A OnceLock is a cell that can be written once and then read from any thread. Returning &'static references means tests need no cloning.

## Accessors and how the crate uses them
Lines: 118-152
The public accessors are thin: event_wire_cases returns a static slice sorted by name, event_wire_case finds one by directory name, and theme_tokens_every_key, quote_cases, quasiquote_cases, behavior_apply_cases and binding_path_cases return the stored text as &'static str. Each is a one-line read of the cached struct.

Tests in this crate and in downstream crates call these accessors to run the shared conformance cases, so every host is checked against the same JSON files. Those test modules are defined elsewhere.
