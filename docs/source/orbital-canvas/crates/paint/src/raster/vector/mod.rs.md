## What this file is for
Lines: 1-32
This is the root of the CPU vector layer in orbital-canvas-paint. Its doc comment explains the job: Path, Line and Text draw commands are rasterized with anti-aliasing through tiny-skia into a straight-alpha RGBA buffer, which a GPU renderer then composites as one texture so vector marks keep their place in the packet's draw order between quads and sprites. Text is drawn from the outlines of embedded fonts. Each label is split into bidirectional runs and script runs, and each run is shaped with rustybuzz, so Arabic joins and runs right to left. Scripts with no bundled face draw a notdef box.

The imports are many: draw packet types from orbital_canvas_base, rustybuzz and unicode crates, atomics and sync types, and tiny_skia drawing types. Some tiny_skia types are renamed with as, such as LineCap as SkCap, so they do not clash with the packet's own types of the same name. The line with pub use of TextFamily as Family re-exports a type under a shorter name for the sibling modules.

## draw_command
Lines: 33-196
draw_command is a private function that takes a mutable pixmap, a draw command and a transform, and matches on the command. It is the single place where command variants become pixels. Path builds a path with build_path, a helper in skia_paint, and uses let else to return early when it is empty, then fills and strokes it. GradientPath prefers a gradient to a flat color, painting through paint_gradient_path. PatternPath builds a repeating tile shader with Pattern::new, a SpreadMode of Repeat and nearest filtering, after checking the scale is finite and positive. Blurred and Shadow call blur_onto. ClippedPath builds a coverage mask with region_mask and passes it as the optional mask argument. Line builds a two point path and strokes it with butt caps and miter joins.

The Text arm rotates the transform about the text position when rotation is not zero, computes bold from the weight at 600, gets paths from text_path, draws an optional halo stroke with round caps, and then either fills text with a single color or, when color runs exist, fills each color group in turn. The final wildcard arm ignores commands that this layer does not draw, such as quads and sprites.

```mermaid
flowchart LR
A[draw_command] --> B[Path]
A --> C[Text]
A --> D[Blurred]
A --> E[ClippedPath]
A --> F[3 more kinds]
```

## Blur
Lines: 198-301
blur_input draws a Blurred command's child, or all the children of a Shadow, into a fresh layer and takes its raw pixels with take. For a shadow it tints the coverage by multiplying each pixel's channels with the shadow color and alpha, using chunks_exact_mut to see four bytes at a time and iter_mut with zip for the channels. It returns the coverage and the sigma in device pixels, scaled by the average absolute scale of the transform.

blur_onto wraps that coverage in an image crate RgbaImage, blurs it with imageops::blur when sigma is positive, rebuilds a Pixmap from the bytes, and draws it onto the target. Each failure point is a let else that returns quietly. BLUR_REACH is a public constant of two, because the image crate cuts its Gaussian at two sigma and a GPU blur using the same reach draws the same layer. BlurInput is a public struct for a GPU pass, rasterize_blur_input builds it, and is_blur tests a command with matches.

## Clip masks
Lines: 303-353
region_mask builds a Mask covering every clip path and excluding every cut path. It fills the mask with 255, intersects each clip path, and for each cut path draws a hole mask and multiplies the existing coverage by the inverse of the hole, using integer arithmetic with rounding. Mask::new returns an Option, so the question mark works in a function returning Option. rasterize_clip_mask converts the mask into a white RGBA texture whose alpha is the coverage, for GPU masking.

## Rasterizing a run
Lines: 355-394
rasterize draws a slice of command references into a transparent surface at a scale and returns straight alpha RGBA bytes. It delegates to rasterize_box, which also takes an origin, so a run is drawn into its own box instead of the whole canvas. rasterize_box makes a pixmap, builds a scale and translate transform, draws every command, takes the bytes, and then converts from premultiplied to straight alpha: for pixels whose alpha is neither zero nor 255 it divides each color channel by alpha with rounding and clamps with min.

## Module wiring
Lines: 396-409
The file declares five private child modules, bounds, fonts, glyphs, shaping and skia_paint. It then re-exports the public items of four of them with pub use of self paths and the glob, and imports the skia_paint items privately with use. This keeps one flat public path for every function. The cfg test module named tests is declared last and lives in a separate file.

The rest of the crate and the renderers call rasterize, rasterize_box, rasterize_blur_input, rasterize_clip_mask, is_blur, plus the re-exported bounds, font and text functions.
