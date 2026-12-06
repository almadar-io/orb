## What this file is for and the re-exports
Lines: 1-11
This file is the kernel's one door to synchronization primitives. On a hosted build it re-exports parking_lot's Condvar, Mutex, MutexGuard and RwLock, plus the standard library's LazyLock and OnceLock. On a bare-metal build, where there is no operating system, it re-exports spin locks instead, with Lazy renamed to LazyLock. The header states the rule: every caller names these paths and never a platform crate, so a target change is made once, here.

The mechanism is conditional compilation. A cfg attribute with feature = "std" decides which pub use line is compiled. Because both versions expose the same names, code elsewhere in the crate compiles unchanged against either one.

```mermaid
flowchart LR
A[crate sync] -->|std| B[parking_lot]
A -->|std| C[std OnceLock]
A -->|no std| D[spin]
A -->|no std| E[own OnceLock]
```

## A OnceLock for bare metal
Lines: 12-64
spin has no OnceLock, so the file defines one. It wraps spin::Once<T> and offers the same surface as std::sync::OnceLock: new, get, get_or_init and set. new is a const fn so the cell can live in a static. get_or_init forwards to call_once. set offers the value through an Option held in a local; call_once takes it only if the cell is still empty, and the leftover Option decides the result, Ok when the value went in and Err with the refused value otherwise. Returning the refused value on Err is the standard behavior of the std type.

Default, Clone and Debug are written by hand. Clone builds an empty cell and copies the value over if present. Debug prints the content with debug_tuple. Each impl has bounds on T, such as T: Clone, which means the cell is clonable only when its content is.

## kernel_local and its bare-metal cell
Lines: 65-114
kernel_local is a macro_rules macro, exported with macro_export, that declares kernel-local state. On a hosted build it expands to std::thread_local, one copy per thread. There are two arms, one for const initializers and one for plain ones, and each recurses on the remaining tokens with $($rest:tt)*, a common way to accept several declarations in one macro call. The empty arm ends the recursion.

On bare metal the same macro expands to a static KernelLocal<T>. The comment explains why this is acceptable: a bare-metal build runs one kernel thread per address space, so a static read through with is enough, and the host must keep to one thread. KernelLocal wraps spin::Lazy and has a const new that takes a function pointer and a with method that calls a closure with a reference. Because the cell is only safe under that contract, the file writes unsafe impl Sync for KernelLocal, with a SAFETY comment stating the single-thread promise.

## Thread identity and the bare-metal Condvar
Lines: 115-158
ThreadKey names which kernel thread is running. On a hosted build it is a type alias for std::thread::ThreadId and current_thread returns the current id. On bare metal it is a unit-like struct deriving Clone, Copy, Debug, PartialEq, Eq, Hash, PartialOrd and Ord, and current_thread always returns the same value, since there is only one thread.

The bare-metal Condvar is a stand-in. With one kernel thread nothing can ever signal it, so wait panics with a message saying a dispatch waited for a lane another holds, which is a host defect, and fails loudly instead of hanging. notify_all and notify_one return false. The generic method wait<T> takes a mutable reference to a MutexGuard to match the parking_lot signature.

The rest of the crate imports Mutex, RwLock, OnceLock and LazyLock from crate::sync, and uses kernel_local for per-thread state. For example fixtures.rs imports OnceLock from here and blobs.rs declares its scope with kernel_local.
