# Changelog

## 20.0.0

### Removed (breaking, `@almadar/shell-web` and `@almadar/shell-runtime`)
- `stampEmitSource` and `StampEmitIdentity`, with the subpath `@almadar/shell-runtime/events/emit-stamp`: the kernel stamps emitted events.
- `SlotRenderConfig.autoDismissMs` and `SlotContent.autoDismissAt`: the web shell no longer removes slot content on a timer of its own.
- The stub hooks `useFileSystem`, `useExtensions`, `useFileEditor`, `useCompile`, `usePreview`, `useAgentChat`, `useValidation` and `useDeepAgentGeneration`, with their types: they did no real work.

## 19.5.0 (2026-11-30)

Released together: `@almadar/orb` 19.5.0, `@almadar/kernel` 19.5.0, `@almadar/orb-shell-typescript` 19.5.0, `@almadar/core` 11.7.0, `@almadar/std` 17.5.0, `@almadar/logger` 2.7.0, `@almadar/syntax` 2.5.0, `@almadar/shell-browser`, `-runtime`, `-web` and `-node` 1.5.0, and `@almadar/lolo-ar` and `@almadar/lolo-sl` 2.6.0.

### Concurrency
- The kernel runs on owner kernels, one per core, that talk by messages: every row and session has one owner, and detached work travels as a message instead of sharing state.
- Each HTTP request, connection and stream is its own keyed row across the whole pipeline: parsing, routing, dispatch, compression, static files, server-sent events, live feeds and the program host.
- Deadline ticks step only the rows that are due.
- Guards are evaluated without holding the state lock.
- A server listener survives running out of file descriptors, and raises the open-file limit at start.
- The `orb` binary uses the mimalloc allocator.

### Serving
- `orb serve --session-expiry` sets how long a session without a live stream is kept, and expired sessions are swept on the tick pass.
- A reopened live stream resumes after the last frame the client saw, so a reconnect does not replay or lose frames.
- Fixed under load on a TLS server:
  - concurrent connections no longer corrupt each other's TLS state;
  - a sign-in's store request is answered on the kernel that asked it;
  - a store request's answer waits until the pass that asked it has committed.

### Language and kernel
- Native mount uses one planner, revives ended sessions, and does not replay emits.
- Hosted guests keep their kernel queue grant.
- On native hosts, shared values are read once per repaint, canvas scenes are built per drawable, and boot parses the program once.
- The `.lolo` kernel is checked against the native kernel by `orb goldens --parity`, which the release now runs.

### std
- `std-load-ramp` and `std-load-user` drive closed-loop load tests, with stream reconnects and percentile reports.
- Agents can delegate to other agents (`std-agent-delegate`, `std-agent-abilities`).
- Rasm flow and story pieces drive scroll-told stories:
  - steps, frames, hosted slots and token travel;
  - pan from nodes, concept popovers;
  - build replay with pause and resume.
- `orb goldens` quotes the step that failed.

### Packages
- `@almadar/kernel` (the wasm kernel) and `@almadar/orb-shell-typescript` now release together with `orb`, and the app template tracks the release.
- Fixed: the TypeScript shell package shipped a template lockfile that generated apps never use; it is no longer included.
- Fixed: the wasm kernel builds again.
