## What this file is for
Lines: 1-102
This is a test-only module that checks orbital_kernel_frame, the native tick clock that drives a real client kernel. Its main fixture is tick-counter, which declares an interval tick named beat that also emits, a frameTick, a state-guarded tick named guardedTick, and a Listener trait that hears Ticker.BEAT. The imports bring in the C functions from kernel_c_api, serde_json Value, CStr, CString and ptr.

Kernel is a tuple struct wrapping the raw handle pointer. Raw pointers are not Send or Sync, so the file adds unsafe impl Send and unsafe impl Sync with a SAFETY comment: the handle serializes every call behind its own call_lock. That is the contract the tests rely on when they use the kernel from several threads. Kernel::new initializes the kernel and asserts the handle is not null, frame and dispatch wrap the C calls and parse the JSON, and Drop destroys the handle.

The helper take_json copies and frees a result string. fired lists the names of ticks that fired, flattening the arrays of each orbital. written searches a response's frames ops for a set or put operation that writes a given field, with the question mark operator on Option inside a find_map closure. field reads that value as a float, panicking with the frame if missing. booted builds the fixture kernel and sends INIT to both traits.

## Clock behavior tests
Lines: 104-247
The first tests pin how the clock counts and fires. The kernel counts three declared ticks, while a schema with none reports zero and its frames return null. An interval tick fires once per elapsed interval and never twice in one pass: a frame at 999 ms does not fire, at 1000 ms it fires once, and a second pass at the same instant does not. A long gap of 10,500 ms still fires only once, not once per missed beat. A frame row carries only the fields written in that pass, with a control showing beats appears when the interval tick fires. A frame tick fires on every pass, including the first.

A state-guarded tick stops after the transition out of its state and resumes on the way back, while an unguarded tick keeps going. Pause makes the clock silent, and resume re-captures the timestamp so a long pause is not replayed as a burst of beats. Resume without a pause leaves the phase alone. Each test uses assert with a message that includes the frame JSON, so a failure shows what the kernel returned.

```mermaid
stateDiagram-v2
[*] --> Running
Running --> Paused : frame_pause
Paused --> Running : frame_resume
Running --> Running : frame fires due ticks
```

## Merged frames and cascades
Lines: 249-336
One frame merges every due tick into a single response: at 1000 ms the three ticks fire together, the fields beats, frames and guarded are updated, and the beat's render effect appears once as a client effect. A tick that emits cascades to its listener through the normal dispatch path: the frame has one dispatch for Ticker, the listener's heard field is 1, local traits have no server leg, and the emitter is not re-run as a seed for its own emit. A quiet frame afterwards has no cascade, which is the control.

Two tests then use threads. The call lock is a read-write lock reached through the handle pointer. In the first, the test holds the write lock, spawns a worker that calls frame, sleeps 150 ms and asserts the worker has not finished, which shows a frame waits behind an in-flight call. Then it drops the guard and joins. The control runs the same without a held lock and expects the worker to finish. std::thread::spawn with a move closure takes ownership of its captures, and Arc shares the kernel between threads.

## Server legs and repaints
Lines: 338-479
persisting_listener_schema builds a schema inline with the json macro. A Ticker has two interval ticks, one that emits and one that persists, and a Persistor listens for the emit and persists a row. The test shows the listener's server work rides on a leg stamped with the tick, naming the orbital, event, tick and target trait, while the tick's own persist has no event to replay under, so it is counted in droppedServerEffects and dropped. A control dispatch checks the dropped effect does not leak onto the next dispatch.

The next test uses the entity-rerender fixture and checks a frame whose tick writes a shared entity repaints the bound sibling and not one that reads no entity. painted_by gathers values painted by a trait. two_tick_schema builds a schema with an Emitter, a Writer and a Hud over a shared Board entity, with the order of the first two chosen by a flag.

## Ordering and visibility
Lines: 481-593
host_shows folds a frame the way a host would, first the response and then each dispatch in order, and reports what a slot ends up showing, using a mutable closure that captures the result. Two tests check that a later tick's repaint wins over an earlier tick's dispatch render of the same slot, and, as a control with the order swapped, that an earlier tick's write leaves the later dispatch render standing and not stripped.

The last group covers visibility. visible_schema defines two traits with ticks, one that runs only while visible and one that does not. orbital_kernel_set_trait_on_screen lets a native host report that a trait is off screen. With both reported off screen, only the plain tick fires, as the message cites EXEC-TICK-4, and once the visible one is reported on screen it fires again. The control shows that a trait the host never reported fires normally.

This file uses only the public C ABI of kernel_c_api and the fixture resolver defined in the crate root, and it adds no code to the crate outside tests.

```mermaid
sequenceDiagram
participant T as Test
participant K as Kernel wrapper
participant A as C ABI
T->>K: frame at time
K->>A: orbital_kernel_frame
A-->>K: JSON envelope
K-->>T: parsed Value
```
