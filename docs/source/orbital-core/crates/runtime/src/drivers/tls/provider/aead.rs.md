## What this file is for
Lines: 1-12

This file is the module root of the AEAD part of the kernel's TLS provider. AEAD means authenticated encryption with associated data: one operation that both hides a message and proves it was not altered. The file declares two public submodules, chacha20 and gcm, which implement the actual ciphers, and it holds two small adapter types that both submodules share. A comment notes that the code is adapted from the rustls-rustcrypto project under an MIT or Apache license.

The imports bridge two libraries. From the RustCrypto side comes the Buffer trait in the aead module. From rustls come BorrowedPayload and PrefixedPayload, which are the buffers rustls uses for outgoing and incoming records. The two libraries do not know each other, so this file adapts one to the other.

## The encrypt adapter
Lines: 13-36

EncryptBufferAdapter is a tuple struct with one public-in-crate field, a mutable reference to a PrefixedPayload. It has a lifetime parameter a, which says the adapter cannot outlive the payload it borrows. That is how Rust lets a wrapper hold a borrowed value safely without copying it.

The adapter implements three traits. AsRef of a byte slice and AsMut of a byte slice forward to the inner payload, so the cipher can read and modify the bytes in place. Buffer is the RustCrypto trait that lets an in-place cipher grow or shrink the data. Its extend_from_slice method pushes the authentication tag onto the payload and returns Ok, and truncate cuts it back. The anonymous lifetime in the impl lines, written as a tick and an underscore, tells the compiler to infer it.

## The decrypt adapter
Lines: 38-60

DecryptBufferAdapter wraps a mutable reference to a BorrowedPayload and has two lifetime parameters, one for the reference and one for the payload it borrows. The two are kept separate because they are independent: the borrow of the payload can be shorter than the data the payload itself points at.

It also implements AsRef, AsMut and Buffer. The difference from the encrypt side is in extend_from_slice. Decrypting only shortens a record by removing the tag, so growing is never valid, and the method returns the aead error. The truncate method forwards to the payload. A type that can only shrink is a good use of a trait method that returns a Result: the impossible operation is reported and not silently done.

```mermaid
classDiagram
Buffer <|-- EncryptBufferAdapter
Buffer <|-- DecryptBufferAdapter
EncryptBufferAdapter --> PrefixedPayload : wraps
DecryptBufferAdapter --> BorrowedPayload : wraps
```

## How the crate uses it
Lines: 60-60

The chacha20 and gcm submodules import both adapters through super and pass them to the encrypt_in_place and decrypt_in_place calls of their ciphers. The provider module in the parent file refers to the cipher types by path, such as aead::gcm::Tls12Aes128Gcm and aead::chacha20::Chacha20Poly1305, when it builds the cipher suites. The adapters themselves are crate-visible, and nothing outside the TLS provider uses them.
