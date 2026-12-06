## What this file is for
Lines: 1-8
This is the unit test module of the game_canvas_2d mapper. It is a child module of game_canvas_2d, and the line use super::star pulls in everything the parent already has in scope, such as from_props, from_props_at, DrawCommand, GameRenderPacket, Gathered, CanvasSceneError and Rect, all defined elsewhere. It also imports TextFamily from orbital_canvas_base::packet and the json! macro from serde_json.

The mapper turns a JSON scene, a list of drawables like draw-shape, draw-text and draw-sprite, into a GameRenderPacket, which is a flat list of DrawCommand values that a renderer paints. Every test here builds a scene with json!, maps it, and inspects the commands or the side tables the mapper gathers.

The first helper is packet_for. It calls from_props and unwrap, so a test that expects success reads as one line. The macro json! builds a serde_json Value from JSON-looking syntax, and it lets Rust variables such as a gradient be spliced in.

```mermaid
flowchart LR
A[json scene] --> B[from_props]
B --> C[GameRenderPacket]
C --> D[assertions]
```

## Shapes, sprites and shadows
Lines: 9-219
The first tests check shapes. One feeds the same linear gradient to a rect, an ellipse, a poly and a path, then collects every GradientPath command with filter_map and a match that keeps only the gradient variant. The pattern Some of Gradient::Linear with named fields destructures an enum inside an Option in one step.

Another test checks the order fill, then pattern, then stroke. A sprite sheet test builds data URLs with a closure, uses the host clock through from_props_at, and shows that an authored clockMs overrides the host clock. A helper called shadowed_disc builds a shadowed ellipse. The shadow test uses a slice pattern, an array pattern matched against as_slice with let else, to demand exactly Clear, Shadow and the shape. A control test shows that a zero blur draws no shadow, and a third shows that blur is scoped and that unsupported sprite shadows and blend modes paint nothing extra.

The text pipeline test confirms that draw-text and draw-text-layer both produce Text commands with the right size, weight, alignment and family. A further test checks serif and sans families and the parse_text_font helper.

## Carets, selections and colour runs
Lines: 220-566
The editable helper builds a draw-text node and merges extra keys into it by looping over an object. quads is a small helper that picks every Quad rectangle out of a packet. The caret tests assert that a caret is a thin bar placed at the shaped width of the text before it, using orbital_canvas_paint::vector::shape, and that a selection band is drawn before the text, which puts it behind the glyphs.

Next come colour runs. Constants WHITE, RED and BLUE are f32 arrays, and text_commands returns a Vec of tuples. colour_run_error calls unwrap_err and matches on CanvasSceneError::InvalidProp, so each invalid input is checked by field name and by message text. The tests show that a run colours exactly its characters, that no runs serialize to nothing, that adjacent runs work, that runs split across wrapped lines get line relative indices, that a hard newline counts as a character, and that opacity scales a run alpha. Control tests sit beside most of them and prove the feature is off when not asked for.

```mermaid
flowchart LR
A[editable helper] --> B[caret bar]
A --> C[selection band]
A --> D[colour runs]
D --> E[line splitting]
```

## Preedit, blink, bidi and fonts
Lines: 567-900
A preedit test shows composed input text inserted at the caret, underlined, with the caret following it. A blink test calls from_props_at at three times, to show the caret is on in the first 530 milliseconds, off in the next and on again, and that has_active_fx stays true so frames keep coming.

The bidirectional tests use edit_hit, which maps a scene with hit set and returns the caret edges. Arabic text runs right to left, a ligature shares its advance between its characters, and mixed text puts carets in visual order. A selection across a direction change paints two rectangles, and a pointer position maps back to the logical index through index_at. Left to right text keeps prefix width edges, and right alignment ends at the anchor.

The font tests check numeric CSS weights, an out of range weight, and a family list that takes the first family the pack carries. Then come tests on stroke only shapes, dash arrays, rotation about a world pivot, and offsets of a poly in a free scene.

## Animation, errors and backgrounds
Lines: 901-1122
This section opens with the keyframe animation test. A rect animates width and fill between two keyframes, and the test samples the scene at the halfway point and after the end, reading the Quad with find_map and a closure.

An unresolved sprite is a typed error: matches on Err of CanvasSceneError::UnresolvedSprite. Another test registers a bad image with ensure_asset and shows that a failed image paints nothing while the rest of the scene still paints. The maxWidth tests show that a label wider than its limit is drawn smaller, that a narrower one keeps its size, and that invalid maxWidth values are scene errors named maxWidth. The skinned mesh and fx layer tests show that errors from lower crates reach CanvasSceneError through wrapping variants. The last test shows the background colour staying under a tiled background image.

## Groups, fx layers, camera and canvas nodes
Lines: 1123-1584
The draw-group tests show that a group translates its children and multiplies their alpha, that its animation moves children on the host clock, that a clip makes a ClipGroup command, and that a rotated and scaled group turns a rect into a Poly. The fx layer test uses an epoch clock to check ring stroke alpha and the removal of expired effects.

The camera tests check the Clear colour fallback and cell shapes projected to a diamond in isometric space with exact numbers. cameraPos centres the viewport, layer items paint with the layer atom, and an isometric grid gets a base offset.

evade_like_node builds a canvas node with children, and from_canvas_node routes those children to drawables. The tests assert that the routed packet equals the packet from direct props, by comparing serde_json::to_value outputs. Others cover camera zoom, a string camera that is not a camera object, explicit drawables beating children, a nested props shape equal to the flat shape, and a refusal of 3d mode through assert_eq on an error value. The viewport tests show from_canvas_node_in_viewport changes the packet size but not cell size.

```mermaid
sequenceDiagram
participant T as test
participant M as from_canvas_node
participant P as from_props
T->>M: canvas node
M->>P: drawables and camera
P->>M: packet
M->>T: packet or error
```

## Sprite size, SDF shapes and material time
Lines: 1585-1800
first_sprite_dst and sprite_scene help check sprite sizing. With no width and height, a sprite is one cell on a tile grid and its native pixel size on a free board. An explicit size counts in cell fractions.

The SDF tests, for signed distance field shapes, use free_props, rect_shape and sdf_commands. A plain rect keeps its Quad, while corners, a material or a new shape kind such as capsule, arc or polygon becomes a Sdf command. A table of tuples in a for loop drives the shape kinds. A bad WGSL material names the field material.wgsl in the error, and a bad corner kind names corners.kind. The anchor test shows that a material gets elapsed seconds since its anchor, and rests at zero without an anchor or an epoch.

The last test in this range begins the semantic tests: a node inside a scaled group sits where the group draws it.

## Semantic nodes and hit regions
Lines: 1801-2075
These tests cover the accessibility tree and hit regions gathered beside the packet. from_props_mapped returns the packet and a Gathered value holding regions, semantic nodes, text hits and measurements.

The tests check that a semantic rect agrees with its hit region, that valueFrom takes a value from a text drawable, that labelledBy takes a name from one even when the text is painted later, and that giving both a literal and a reference is an error. Semantic drawables are sorted by an order field and a drawable without an id is no node. A node without a role is an error. An unpainted rect with hit set is still a region, and the topmost region comes last. A measure flag reports the text size, while a paragraph with a width wraps into lines within that width.

## Paragraph layout, text animation and reveal
Lines: 2076-2457
A long test calls layout_paragraph with a ParagraphBox for wrapping, no wrapping, truncation with an ellipsis, a line cap, and hard newlines. ParagraphBox is a plain struct of width, wrap, max_lines and truncate.

Text animation tests use animated_text_props and text_alpha_and_x. A text opacity animation is half opaque halfway, a non-looping one holds its end values, and a looping one wraps.

The reveal tests use reveal_text and six_reveal. No glyph shows before the start, leading glyphs show midway, the unfinished glyph is eased and sits lower, and a finished reveal equals the text without a reveal. offsetY defaults to six. Invalid reveals are errors naming reveal, and a wrapped paragraph counts glyphs across its lines. Right to left text reveals the rightmost unit first.

```mermaid
stateDiagram-v2
[*] --> Hidden
Hidden --> Revealing : start time
Revealing --> Shown : glyph duration
Shown --> [*]
```

## Clocks and start times
Lines: 2458-2634
The started helper builds an animation with a startMs field, and drawn_at maps a scene at an epoch time and then plays the packet's own motion with resolved_at. Tests show that a startMs text animation runs from its start, clamps when it does not loop, and cycles when it does. Shape and group animations start at their instant, and a negative or non string startMs is an error naming animation.

Then a path scale test checks that a scale multiplies path coordinates and that bad scales name the field scale. The clipped_group helper starts the clip tests: a group with three rectangles and a text.

## Clips and smooth unions
Lines: 2635-2866
A rect clip scopes SDF shapes and text in a ClipGroup, and cuts hit regions: a region wholly outside is dropped and a straddling one is cut at the edge. The test uses a let else with a panic message. A control shows no clip group when there is no clip. A rounded clip has curved corners, counted as CubicTo segments, and malformed clips are errors named clip.

The smooth union tests use union_group. Two capsules in a group with smoothUnion become one SdfBlend command with a radius, while each keeps its own region. Cases that cannot blend, such as a zero radius, a stroke, a shadow, an opacity, a material, a third child or a dashed stroke, are errors naming smoothUnion.

## Cover sprites, shadows and rotated groups
Lines: 2867-3110
A cover sprite crops the image to the box aspect ratio. The test creates a PNG in memory with the image crate, registers it under a test URL with register_asset, and checks the source rectangle for square, tall and wide boxes. A plain sprite takes the whole image.

SDF shadows take an offset, and a hard offset shadow with zero blur still draws with a small positive sigma. Text in a rotated group is rotated about the group position, and its hit box covers the rotated bounding box. Control tests check an unrotated group, and a rotated scaled group carries both. An SDF shape in a moved, scaled and rotated group follows the transform. The group offset test shows a static offset adds to the animated one.

## Shrink to fit text
Lines: 3111-3271
fit_node and fitted build a paragraph with a width and run it through from_props_mapped. With fit set to shrink, the font steps down until its measured height is within the box. Control tests show that fit none, or text that already fits, keeps its size, that one unbreakable word shrinks, that shrinking stops at minSize and overflows there, that maxLines is respected, that right to left text works, and that shrinking in a rotated group gives the same size. Missing width or height, an unknown fit and bad numbers are errors.

## Semantic fields and epoch animations in clips
Lines: 3272-3600
Semantic tests check each field in turn. A heading has a level from one to six, otherwise none, and levels outside that range, fractions or strings are refused by the field name semantic.level. A link carries an href, a combobox carries expanded, an option names its owner, and a named group is a node. Each has a control for the missing case and an error for a value of the wrong type.

The epoch animation tests show that a startMs fade is mapped once, and that the packet carries an Animation with an Epoch clock. Inside a clip, the animation records a path to its command. Helpers texts_in and all_texts recurse through ClipGroup, AdditiveGroup and Target commands. Nested clips compose the path, and a scroll animation under a clip moves only its own commands. An untracked opacity stays on a text whose slide the packet plays.

```mermaid
flowchart LR
A[from_props_at] --> B[packet animations]
B --> C[resolved_at]
C --> D[drawn commands]
```

## Halos and insets
Lines: 3601-3785
A heading text without hit still reaches the semantic tree. halo_text and text_halo test that a halo reaches the Text command with its colour and width, and that bad halos are errors named halo.

Inset tests show a second outline painted a gap inside the first, with corner radii reduced by that gap. The match uses a slice pattern with a struct pattern in it, binding several fields and requiring shadow and material to be None. A notched rect keeps its notch kind, a gap wider than the rect paints no inner line, and plain rects and ellipses keep the outer commands and add inner ones. An inset needs a stroke, a stroke width and a gap above zero.

## Sprite tints and three dimensional scenes
Lines: 3786-4172
A constant ICON holds a tiny SVG data URL. Tint tests show that a tint reaches the Sprite command, that no tint gives None, that a palette name takes the theme colour, and that bad tints, or a tint on a target sprite, are refused by name.

The scene3d tests build a draw-scene3d drawable called orb. It maps to one Target command holding a Scene3D and a Sprite over its rect, with texture size equal to the rect times a pixel ratio of two. Helpers targets_of, scene_sprite and held_scene dig the commands out. Drawables without an id get ordered fallback ids. Page scroll moves the sprite and not the target. The scene's own animation plays on the clock and rests without one, the drawable's own animation moves and rotates the whole object, and a scroll clocked animation is played by the packet. A scene with a semantic is one node over its rect. Missing scene, width or height are refused by field. Only a scene that moves wants frames.

## Live clocks, paragraph cache and word breaking
Lines: 4173-4500
Anchored materials do not trigger a re-map, active_fx_live decides whether frames are needed at an epoch time, and a finished non-looping animation is not live although it is mapped once for its end state.

The paragraph tests use broken_words_box and sans_at. A paragraph laid out again comes from a cache, and the test compares against layout_paragraph_uncached and checks paragraph_cache_len. Different width, wrap or line cap are different layouts, and an empty paragraph is cached too. A word wider than its box breaks at the last grapheme that fits, and the broken flag is set. Words that fit are never broken, a URL without spaces breaks, wrap off is unchanged, a grapheme cluster is never split, a right to left word breaks in logical order, and truncate prefers an ellipsis. Shrink prefers a smaller size over breaking and breaks only at the floor. A broken word paints and measures two lines.

## Dash offsets and theme layers
Lines: 4501-4551
dashed_route builds a dashed path whose dash offset is driven by a scroll animation. The test shows that a path dash follows the path scale like its outline, and that keyframe offsets use the same units. Half the scroll draws half the route. A control shows an unscaled path keeps its authored dash.

The theme layer test calls prepare_canvas_node and shows a themeLayer laid over the host theme before palette names resolve, and that the layer key is consumed rather than drawn.

## The drawable cache
Lines: 4552-4725
cached_scene builds five drawables, and DrawableCache is a struct whose reused counter records how many drawables were replayed instead of walked. same_mapping asserts that a cached mapping equals a plain mapping, comparing packets as JSON and the Gathered values with assert_eq, which needs PartialEq and Debug on them.

The tests call from_props_cached_at with a mutable reference to the cache. A second mapping of the same scene reuses all five. A changed drawable is walked again while later ones are reused. A new viewport, or a font or asset that lands, reuses nothing. A settled scene reuses at any clock, while a live one reuses only drawables that no longer move. A looping animation is always walked. Another test uses Arc::ptr_eq and strong_count to show the cache holds the newest equal copy so the next frame matches by identity. The last test in this range shows that a split themed scene, prepared with prepare_doc and SceneDoc::split, maps equal to the whole node and keeps themed copies of unchanged drawables.

```mermaid
flowchart LR
A[first mapping] --> B[DrawableCache]
B --> C[second mapping]
C --> D[reused count]
C --> E[walked again]
```

## Origins and how the crate uses this file
Lines: 4726-4803
A split node with children and no list maps as the whole node. The origin tests use origin_props, which adds an origins table to the props. A drawable with an origin maps as it would inside a group at that offset, and its region carries the offset. Nested origins add their parents offsets. A moved origin re-walks only its own drawables, and an unknown or circular origin is an error naming origin or origins.

This file is compiled only for tests, and nothing else in the crate uses it. It documents the behaviour of the mapper by example. The code under test lives in the sibling modules of game_canvas_2d, such as the text module and the paragraph module, and in the base and paint crates, which are defined elsewhere.
