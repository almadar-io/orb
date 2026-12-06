## What this file is for
Lines: 1-22
This module slices sprite sheets. It is the Rust port of a web helper called atlasSlice and sits in the load group of the orbital-canvas-paint crate. An asset can name a sheet image, an atlas json file and a sprite name, and this module cuts one sub-rectangle out of the packed sheet. The module doc names the atlas shapes: a texture atlas with named sub-rectangles, and a tilesheet that is a uniform grid addressed by column and row or by a flat index. The doc also says the port is line by line, so it must stay in step with the web function. The json bytes come from the asset cache in the sibling asset module.

The imports are Rect from orbital_canvas_base, the serde Deserialize trait, HashMap, and the sync types Arc, OnceLock and RwLock for a shared cache.

## Atlas data types
Lines: 23-92
SubTexture, TextureAtlas, Tilesheet, SpriteSheetAtlas and AnimationDef are plain structs that derive Debug, Clone and Deserialize. The serde attribute rename_all with camelCase maps json keys such as subTextures onto Rust field names such as sub_textures, so Rust keeps snake case while the file keeps its own style. Optional json fields are Option types, which deserialize as None when missing. In AnimationDef the loop field is written with the raw identifier prefix r#, because loop is a Rust keyword.

ParsedAtlas is an enum with three variants, Texture, Tilesheet and SpriteSheet, each wrapping one of those structs. The variant is chosen by which keys are present, not by a tag in the data. The static PARSED, a OnceLock around a RwLock around a HashMap of Arc values, caches parsed atlases by url, and the parsed function creates it on first use.

```mermaid
classDiagram
ParsedAtlas --> TextureAtlas : Texture
ParsedAtlas --> Tilesheet : Tilesheet
ParsedAtlas --> SpriteSheetAtlas : SpriteSheet
TextureAtlas --> SubTexture : sub_textures
SpriteSheetAtlas --> AnimationDef : animations
```

## Parsing and caching
Lines: 94-146
parse_atlas takes json bytes and returns a Result with a String error. It parses to a serde_json Value through helpers in orbital_core_base, then checks keys in order: subTextures means a texture atlas, tileWidth means a tilesheet, and frameWidth with frameHeight and animations means a sprite sheet. Each branch deserializes the Value into the matching struct and returns early with the enum variant; map_err turns each deserialization error into a message naming the type. If no shape matches it returns an Err built from a string literal with into.

parsed_atlas is the cached lookup. It takes a read lock inside a block so the lock is released before more work, returns a cloned Arc on a hit, and otherwise asks the asset module for the bytes. The question mark returns None while the json is still loading. A successful parse is wrapped in Arc, stored under a write lock, and returned; a failure is logged with tracing and gives None.

## Resolving rectangles
Lines: 148-233
sub_rect_for matches on the atlas variant. For a tilesheet it parses the sprite as column and row, split on a comma, or as a flat index, in which case rem_euclid and div_euclid give the column and row for a grid of a given width. Parsing uses the turbofish form parse::<i64>, and the question mark after ok turns a failed parse into None. After bounds checks it computes x and y from margin, spacing and tile size. For a texture atlas it looks up the name in the HashMap and copies the stored rectangle. A sprite sheet gives None here.

sprite_sheet_frame takes an atlas, an animation name, an optional loop override and a time in milliseconds. A let else pattern returns None for any other variant. After a list of validity checks, it computes the frame duration from the frame rate, then picks the frame either by wrapping time with rem_euclid for a loop or by clamping with min for a one-shot, and builds a rectangle from the column and row. resolve_atlas_rect joins the cache lookup and sub_rect_for for callers.

## The tests
Lines: 235-311
The tests include json constants as raw strings. They check that a named rectangle resolves and an unknown name gives None, that the column and row form and the flat index agree on a tilesheet with margin and spacing, that an index past the grid gives None, that unknown json is rejected, and that sprite_sheet_frame follows its clock and loop override.

Other code in the crate and in the map crate asks resolve_atlas_rect for the source rectangle of a sprite, and the web side of the project keeps the original TypeScript function this one mirrors.
