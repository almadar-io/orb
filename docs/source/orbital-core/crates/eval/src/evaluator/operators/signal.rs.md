## What this file is for
Lines: 1-11

This file implements the signal/* operators of the evaluator: pure analysis of audio held in a kernel memory block. The doc comment says the PCM is a block of f32 samples, little endian, interleaved by channel. It sits in the operators folder of the eval crate, next to string, tree, vector and the other operator families.

The top imports bring in the shared macros and everything from the parent operators module with glob imports. A cfg attribute pulls in the std prelude only when the std feature is off, which shows how the crate supports both std and no-std builds. A small helper, invalid, builds an OrbitalError that wraps EvalError::InvalidArgument with the operator name in front. It takes impl std::fmt::Display, an argument position generic that accepts any printable detail without boxing.

## Reading the spec: Framing and its helpers
Lines: 12-72

Framing is a plain struct that holds the validated analysis settings: channels, an optional channel, window, hop, start and an optional count. Option is Rust's way to say a value may be absent, so a channel of None means mix all channels.

field_int reads a required integer from a spec record. It chains get, ok_or_else and int, then maps the error type with map_err. The question mark operator in callers propagates the Result upward, which is the error handling idea used throughout the file: every step returns Result and failures flow out without exceptions.

optional_index treats a missing key or Value::Null as None, and otherwise converts to usize with usize::try_from, rejecting negatives. The function framing checks each rule in order: channels at least 1, channel between minus one and channels, window a power of two when the caller asks for it (the bit trick window and window minus one equals zero), and hop at least 1. A local closure, to_usize, captures op and converts i64 to usize. A closure is an anonymous function that borrows variables from the scope where it is written.

```mermaid
flowchart LR
A[field_int] --> B[framing]
C[optional_index] --> B
B --> D[Framing]
```

## Pcm and load
Lines: 74-151

Pcm owns the raw bytes as a Vec of u8 plus the channel layout. Its methods are written in an impl block. mono_len divides the byte length by four bytes per sample times the channel count. sample reads four bytes at a computed offset, using slice get with a range so an out of range read gives None instead of panicking, then converts with try_from and f32::from_le_bytes. A missing sample reads as zero, which is how the tail is zero padded. mono either takes one channel or averages all channels.

load is the common entry point. It checks that the first argument is a sealed Borrow value, using a match with a binding pattern, and otherwise returns a kind error. It gets the kernel memory from the BindingContext with kernel_mem, reads the whole block through the KernelMem port, and refuses a block that is not a whole number of f32 frames. It then computes the frame count with div_ceil and returns the Pcm, the Framing and a Vec of frame indices selected by start and count. saturating_add and min keep the arithmetic from overflowing. sample_rate_of reads a positive sampleRate from the spec.

## Bands and the FFT
Lines: 153-210

bands_of reads a list of low and high frequency pairs from the spec. It uses iterator adapters map and collect; collecting into Result of Vec stops at the first error, a generic feature of the FromIterator trait. Each pair must satisfy zero at most low below high.

fft is an in place radix two Cooley-Tukey transform over two mutable slices, one for real parts and one for imaginary parts. The parameters are mutable borrows, so the function changes the caller's buffers without copying. It first does the bit reversal permutation with swap, then runs butterfly passes doubling the length each time, advancing a twiddle factor by complex multiplication.

```mermaid
flowchart LR
A[bands_of] --> B[SignalFramesOp]
C[fft] --> B
```

## The three operators
Lines: 212-314

SignalFramesOp, SignalEnvelopeOp and SignalAutocorrelateOp are unit structs that implement the StrictOperator trait, defined elsewhere in the operators module. A trait is a set of methods a type promises to provide; here apply receives already evaluated argument references and the BindingContext. The require_arity macro, from the macros module, checks the argument count.

signal/frames builds a Hann window, groups FFT bins into the requested bands, and for each frame fills the buffers, runs fft and averages the bin magnitudes with hypot per band. A band with no bins gives zero. The result is a Value array of arrays. signal/envelope computes the RMS energy of each frame. signal/autocorrelate takes a list of numbers plus minLag and maxLag, validates the range, and returns the mean lagged product per lag, with zero when the lag reaches the end of the list.

```mermaid
sequenceDiagram
participant Eval as Evaluator
participant Op as SignalFramesOp
participant Mem as KernelMem
Eval->>Op: apply args ctx
Op->>Mem: length and read
Mem->>Op: bytes
Op->>Eval: array of rows
```

## Tests and how the crate uses it
Lines: 316-602

The test module defines Fake, a KernelMem implementation over a Vec of bytes, so the operators can run without a real host. Helpers build sealed Borrow values, records, bands and sine waves, and run builds an SExpression from JSON and calls eval_expr. The tests check that a sine lands in its band while silence is zero, that the frame count is a ceiling and the tail is zero padded, that start and count select frames, that bad specs return InvalidArgument, and that autocorrelation of a pulse train peaks at the period.

The rest of the crate registers these three structs in its operator table, which is defined elsewhere, so the s-expressions signal/frames, signal/envelope and signal/autocorrelate reach this code. Hosts supply the memory through the KernelMem port.
