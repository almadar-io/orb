## What this file is for
Lines: 1-28
This module decodes SVG sprites: it reports an intrinsic size and rasterizes at an exact pixel size. It lives in the raster group of orbital-canvas-paint. Raster images are decoded elsewhere at GPU upload time. An SVG has no pixel size, so the renderer chooses one, the on-screen size times the surface density, rounded into buckets so that a zoom animation does not make a new texture each frame. Parsed trees are cached per url here, and textures per url and size by the renderer.

It imports resvg with its tiny_skia and usvg parts, and the same cache types as the asset module. The Raster struct is a public result: width, height and a Vec of straight, non premultiplied RGBA bytes.

## The parse cache
Lines: 22-67
Two statics hold caches: TREES maps a url to an Option of an Arc around a usvg Tree, and PARSES counts parses per url. Both are OnceLock around RwLock so they are created lazily and guarded for threads. Storing an Option means a failed parse is remembered as None.

parse_count is a small observability function that reads the counter. The private parse function increments the counter by taking the entry for the url with or_default, a pattern that creates a zero if missing, and then dereferencing it to add one. It calls usvg::Tree::from_data and converts its error to a String. tree_for checks the cache with a read lock, returns a clone of the cached Option on a hit, and otherwise parses, logs a warning on error, stores the result, and returns it. Cloning an Arc is cheap, so many callers can share one tree.

```mermaid
flowchart LR
A[intrinsic_size] --> C[tree_for]
B[rasterize] --> C
C --> D[parse]
D --> E[usvg Tree]
```

## Sizes and buckets
Lines: 69-100
intrinsic_size returns the width and height of the tree rounded up to at least one, as unsigned integers; the cast with as truncates after ceil and max. These are the image dimensions that mappers use for whole-image sprites.

raster_scale chooses a scale for a target number of device pixels per unit. It returns one for non finite or non positive input, and otherwise rounds the base two logarithm times four up to an integer and raises two to that over four. That is a quarter octave bucket: the texture is never blurrier than needed, and continuous zoom reuses a small set of textures. raster_size multiplies the intrinsic size by the scale and shrinks both sides by a common factor k when either exceeds max_dim, keeping the aspect ratio, with floor and a minimum of one.

## Rasterizing
Lines: 102-122
rasterize gets the cached tree, makes a tiny_skia Pixmap of the exact size, whose constructor returns an Option so the question mark handles a zero size, builds a scale transform from the target size over the intrinsic size, and calls resvg::render into a mutable view of the pixmap. The pixmap stores premultiplied alpha, so the loop calls demultiply on each pixel and pushes four bytes into a Vec preallocated with with_capacity, producing straight RGBA like the image crate does.

## The tests and the crate
Lines: 124-207
The tests use small inline SVG strings. They check intrinsic size, rasterizing at the requested size with the center pixel red, straight alpha after demultiply, a failed parse cached and not retried using the counter, one parse per url across several rasterizations, raster_scale bucketing and idempotence, and raster_size clamping while keeping the two to one aspect.

The asset module calls intrinsic_size when it needs image info for an SVG, and the renderers call rasterize and raster_size when uploading SVG sprites as textures.
