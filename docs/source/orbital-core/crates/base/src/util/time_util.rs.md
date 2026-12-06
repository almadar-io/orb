## What this file is for
Lines: 1-19
This file is the kernel's one source of wall-clock time. The header explains why it exists: std::time::SystemTime::now and chrono::Utc::now panic on bare wasm32-unknown-unknown, the target of the egui-via-wasm renderer. So native keeps the SystemTime and chrono behavior, wasm reads the clock through js_sys::Date, and one convergence point keeps every operator and state-machine timestamp in step across both paths.

The file is built almost entirely from cfg attributes. Three build shapes appear again and again: target_arch = "wasm32", hosted native with the std feature, and bare metal with no std and not wasm. For each public function there is one definition per shape, so a caller sees one function and the compiler keeps exactly one. now_millis on wasm reads js_sys::Date::now and casts to i64.

```mermaid
flowchart LR
A[now_millis] --> B[wasm js Date]
A --> C[installed clock or SystemTime]
A --> D[host clock]
```

## Native clock, monotonic time and installed clocks
Lines: 20-59
On hosted native builds a static OnceLock holds an optional installed clock function, a fn pointer returning i64. install_clock sets it with assert! that it is the first time, so a harness that runs two kernels side by side can give both the same time for the @now binding. now_millis uses the installed clock when there is one, otherwise SystemTime::now minus the UNIX_EPOCH with unwrap_or(0) if the clock is before the epoch.

monotonic_ns returns nanoseconds on the process's monotonic clock, measured from its first reading using a local static OnceLock<Instant> and get_or_init. The os/clock-monotonic operator and the cost meter read the same clock. u64::try_from with expect states the invariant that a process runs under 584 years.

On bare metal there is no operating system clock, so a HOST_CLOCK static holds a function installed at boot. now_millis expects it to have been installed, and its message names install_clock as the fix.

## Local offset and the other time shapes
Lines: 60-112
local_offset_minutes returns the host's own UTC offset in minutes east at a given instant, with daylight saving, read from the browser or the OS and never from a zone database. On wasm it builds a js_sys::Date, sets the time and negates get_timezone_offset. On native it asks chrono::Local for the offset at that millisecond, with single and map_or to handle ambiguous or missing local times, defaulting to zero. A bare-metal host has no zone and returns zero.

now_millis_f64 converts to f64, the shape time operators want. now_rfc3339 gives an ISO-8601 string for metadata stamps, again in three versions: js_sys on wasm, chrono with the installed clock or Utc::now on native, and chrono from the host clock on bare metal with an expect that states the clock must answer a representable instant.

Other modules in the crate, including the cost meter in alloc_meter.rs and the evaluator's time operators, call these functions instead of reading the clock themselves. Those callers are defined elsewhere.
