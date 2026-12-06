## What this file is for
Lines: 1-15

This file is the one entropy source of the kernel's TLS. The module comment says it is a ChaCha20 deterministic random bit generator, seeded from the journaled Random ask. A session installs its generator for the span of each call into rustls. Outside that span there is no randomness at all, and every draw fails. That rule makes a TLS session a pure function of its seed, so replaying the journal replays the session byte for byte.

The imports include RefCell from std, the RngCore and SeedableRng traits and the ChaCha20Rng type from rand_chacha, and the GetRandomFailed error and SecureRandom trait from rustls.

The kernel_local macro from the base crate declares a static called ACTIVE. Its type is a RefCell of an Option of a ChaCha20Rng, initialized to None in a const block. RefCell moves the borrow checking from compile time to run time, so the value can be changed through a shared reference. The macro makes the static local to the current kernel instance, and its details are defined in the base crate.

## drbg and Scope
Lines: 16-39

drbg builds a ChaCha20Rng from a thirty-two byte seed with from_seed. Given the same seed it always produces the same stream, which is the property the journal relies on.

Scope is a struct with a lifetime parameter and a field holding a mutable reference to an Option of a generator, called home. Its enter method takes the generator out of home with take, leaving None behind, and puts it in ACTIVE. The returned Scope borrows home for as long as it lives, so nobody else can touch the home slot meanwhile.

Scope implements the Drop trait. When the value goes out of scope, drop takes the generator back out of ACTIVE and returns it to home. This is the RAII pattern: acquiring a resource creates a guard, and the guard's destructor releases it, even when the code leaves early or panics. So the generator is installed only for the span of the call and then handed back with its advanced state.

with_rng is generic over the return type R and takes a closure of type impl FnOnce. It borrows ACTIVE, looks at the Option with as_mut, applies the closure if there is a generator, and turns a missing generator into a GetRandomFailed error with ok_or. Every random draw in the TLS code goes through this one function.

```mermaid
stateDiagram-v2
[*] --> Held
Held --> Active : Scope enter
Active --> Held : Scope drop
Active --> Active : with_rng
```

## SeededRandom and how the crate uses it
Lines: 41-48

SeededRandom is a unit struct that derives Debug and implements the rustls SecureRandom trait. Its fill method asks with_rng to fill the given byte slice with fill_bytes. When no generator is installed, it returns the failure.

The provider function in the parent module sets secure_random to a reference to SeededRandom, and the kx module calls with_rng directly to create its secret keys. The session module, which is not in this file, builds the generator with drbg from the journaled seed and wraps each call into rustls in a Scope.
