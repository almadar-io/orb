## What this file is for
Lines: 1-10

This file defines the frame delta that a response carries back to a client: a session name, a from version, a to version and a list of operations against the kernel's record of what the client holds. The module comment states the key property: operations are absolute and idempotent, so applying one twice changes nothing, and a client applies a delta only when it sits at the from version.

It sits in the effects part of the runtime crate. The imports show two ideas: a cfg attribute that pulls in the std prelude when the std feature is off, and serde traits, including the low-level Visitor and SeqAccess types, because the wire format is hand written. Value and ValueMap come from the base crate.

## The FrameOp enum
Lines: 11-27

FrameOp is an enum with four variants: Put holds a whole frame, Set holds a vector of frame and field-map pairs, Del removes one frame, and Clear forgets everything. An enum lets one type hold values of different shapes, and a match must handle every variant.

The doc comment gives the wire form: each op is an array headed by its name, such as put, set, del or clear. That is not what serde would derive for an enum, which is why the file implements Serialize and Deserialize by hand further down.

```mermaid
classDiagram
FrameOp <|-- Put
FrameOp <|-- Set
FrameOp <|-- Del
FrameOp <|-- Clear
```

## FrameDelta, FrameTheme and FrameIdentity
Lines: 29-67

FrameDelta is a struct with optional session, from, to, ops, and optional identity and theme. It derives Debug, Clone, Default, PartialEq, Serialize and Deserialize. The serde attributes rename fields to camelCase and skip optional fields when they are None, so the wire stays small. The derive of ts_rs::TS is gated by cfg_attr on test plus the ts-export feature, which generates TypeScript types only when asked.

FrameTheme carries an optional theme key, and FrameIdentity carries an optional user Value, with a ts type override of JsonValue. Both are present only when they changed since the last delta, and a snapshot always carries them. The Option type models absence explicitly instead of a null sentinel.

## Building and folding deltas
Lines: 69-142

The impl block for FrameDelta has absolute, which builds an unversioned delta from an iterator of frame and field pairs. It takes impl IntoIterator, a generic bound written in argument position, and folds the pairs into a Vec using push_set. Fold is a closure-based reduce, and the closure takes the accumulator by mutable value and returns it.

fold_into applies the ops to a BTreeMap of frames, borrowing the map mutably. It matches each op: Clear empties the map, Del removes a key, Put inserts a clone, and Set uses the entry API with or_default and extend to merge fields into an existing frame or create one. is_snapshot uses the matches! macro to check for from zero and a leading Clear.

The private SetFrames wrapper holds a borrowed slice with an anonymous lifetime and serializes it as a map, wrapping each entry in the in_held_region helper from the base crate, defined elsewhere. FrameOp::push_set adds fields to a trailing Set op or starts one, and returns early for an empty field map. It uses last_mut and iter_mut to edit in place under the borrow rules.

```mermaid
flowchart LR
A[absolute] --> B[push_set]
B --> C[Set op]
D[fold_into] --> E[BTreeMap frames]
C --> D
```

## Hand written serde for FrameOp
Lines: 144-220

The Serialize impl matches on the variant and writes a sequence: the name string first, then the payload elements, with a declared length. Put writes three elements, Set writes the name and the SetFrames wrapper, Del two, and Clear one. The held region wrapper surrounds the field serialization.

For reading, FrameOpVisitor implements Visitor, the serde pattern where a deserializer drives a visitor that receives the data. The expecting method describes the shape for error messages. visit_seq has a small generic helper, next, which reads one element and turns a missing one into a custom error naming what is missing. It reads the name, matches it to build the op, rejects unknown names, and finally checks that no extra elements follow using IgnoredAny. Set deserializes into a BTreeMap first and then collects into a vector.

The Deserialize impl for FrameOp calls deserialize_seq with the visitor. The impl carries a lifetime parameter de, which lets the data borrow from the input.

## How the crate uses it
Lines: 220-220

The response type in the sibling response module carries a FrameDelta, and the live push and the embed layers fold and send these deltas. Those callers are defined elsewhere; this file gives only the type, its wire format and the fold rule that a client applies.
