## What this file is for
Lines: 1-16

This child module of the frame renderer sends plain text through the glyph atlas and merges the results into one instance buffer per atlas page. It imports the parent's names with use super::star. GlyphBuffer holds a wgpu Buffer, its capacity and the last frame that used it. Constants set the minimum buffer size of 1024 bytes and how many frames an unused buffer is kept.

## Placing text and reusing buffers
Lines: 18-95

atlas_text creates the GlyphPass lazily with get_or_insert_with, calls place_text, and maps each page and instance list into Draw::GlyphRun. Because place_text returns None for text the atlas cannot draw, the question mark operator turns that into None, and the caller falls back to the CPU vector layer.

glyph_instances finds a reusable buffer. glyph_buffers is behind a Mutex, so the method locks it and recovers from poisoning with unwrap_or_else and PoisonError::into_inner, which takes the data even when another thread panicked. It filters buffers not used this frame with enough capacity and picks the smallest with min_by_key. Otherwise it creates one sized to the next power of two and counts it with an atomic fetch_add using Relaxed ordering. It then uploads with queue.write_buffer. This takes only a shared reference to self thanks to interior mutability through the Mutex and atomic.

prune_glyph_buffers uses get_mut, which needs no lock when one has exclusive access, and retain to destroy buffers unused for too many frames.

```mermaid
flowchart LR
A[atlas_text] --> B[GlyphRun]
B --> C[finalize_glyphs]
C --> D[glyph_instances]
D --> E[Glyphs draw]
```

## Merging runs
Lines: 104-143

finalize_glyphs walks the draw list and merges adjacent runs of the same page. It keeps a pending Option of page and instances and defines a closure flush that uploads the pending list and pushes a Draw::Glyphs. The loop matches each draw: a GlyphRun either appends to the pending list with append when the page is the same, or flushes and starts a new pending entry; any other draw flushes first and is passed through. take on the Option moves the value out and leaves None. The match arm with a guard on Some of p and list shows pattern matching with a condition.

The parent module, defined elsewhere, calls atlas_text while building draws, then finalize_glyphs before encoding, and prune_glyph_buffers each frame.
