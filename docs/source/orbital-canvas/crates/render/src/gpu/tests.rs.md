## What this file is for
Lines: 1-63
This is the test module of the gpu operator host, compiled only for tests through a cfg test declaration in the parent. Its doc comment says the tests run end to end through GpuHost answer, and that every test returns early when the machine has no adapter, so a machine without a GPU passes quietly.

The imports bring in record and GpuHost from the parent, the GpuAnswerer trait, which supplies the answer method, and the OsError, OsErrorKind and OsOp types from orbital_core_base. Small builder functions make Value inputs: names builds an array of strings, ints an array of integers, text a string. The function call forwards to answer, handle pulls a field from a reply with expect, and open creates a host and opens a device, returning an Option so tests can skip with let else. The function buffer creates a buffer through the Buffer create operation, and u32_bytes flattens integers into little endian bytes with flat_map.

## Shaders and command builders
Lines: 64-154
Two WGSL constants are the programs under test. ADD is a compute shader that adds two storage arrays, and TRIANGLE is a vertex and fragment pair that covers the screen with one red triangle. The generic helper kind_of takes any Result whose value type implements Debug and returns the error kind, so tests can assert which kind of error came back. The Debug bound is needed because expect_err prints the unexpected Ok value.

The builders write_cmd and read_cmd make command records. The function job submits a list and returns the bytes of each read in order. Thin wrappers write and read build on it, and u32s converts bytes back into integers with chunks and from_le_bytes.

```mermaid
flowchart LR
A[open] --> B[buffer]
B --> C[write_cmd]
C --> D[job]
D --> E[reads bytes]
```

## Compute and texture tests
Lines: 155-336
The test vector_add_runs_on_the_gpu_and_reads_back creates three buffers, a shader, a compute pipeline and a bind group, then submits one list of writes, reads and a dispatch. It checks that a read before the dispatch sees zeros, that a read after sees the sums, and that the input is untouched as a control.

The test a_texture_write_repacks_its_rows_and_lands_in_order makes a three by two float texture. A twelve byte row is padded to 256 in the upload, and a compute shader copies the texels into a buffer that proves they landed row by row. It also checks that a short write is invalid.

## Validation and error kinds
Lines: 337-438
One test shows that a map-read buffer is read after the whole list, so two reads map it once, and that a later copy into it is refused. Another checks the alignment and range rules: writes and reads off a multiple of four, or past the end, are invalid, a read of a buffer with only storage usage is invalid, and a valid write is read back as control. A job with only a write answers an empty reads list.

## Rendering and error answers
Lines: 439-561
The helper render_to_pixels creates a texture, a render pipeline, a render command that clears to blue, and a copy to a buffer, and returns the pixels as an Option. Tests check that three vertices fill the texture red and that zero vertices only clear it. Invalid WGSL answers an invalid error with a message, and the same device still takes good WGSL afterwards. An unknown or empty usage list is invalid.

```mermaid
sequenceDiagram
participant T as Test
participant H as GpuHost
participant G as Device
T->>H: shader create
H->>G: scoped create
G->>H: error scope result
H->>T: invalid with message
```

## Lifecycle and the registry
Lines: 562-709
Further tests cover lifetimes. A released buffer answers closed, and so does a second release. A closed device answers closed for itself and its objects while another host's device is unaffected. Handle ids are never reused. Device open reports compute limits and rejects an unknown feature. Reads reuse one staging buffer, which the test inspects through the private staging field, possible because the test module is a child module and may see its parent's private items. The final test checks that resolve in the drawable module finds a live buffer, returns WrongDevice on another device and NotLive after release. These tests exercise the code in create, submit and drawable together.
