## What this file is for
Lines: 1-19

This is the unit test file for the CPU vector rasterizer in the paint crate. It is a child module of the vector module, so use super::star brings in everything that module has in scope, including rasterize, command_bounds, shape, the draw command types and the font identifiers. Nothing here is shipped code. The tests run with cargo test and show what the vector layer promises: where a command's pixels land, how text is shaped and drawn, and how fonts are chosen.

Three helpers open the file. RED is a const four float color. at reads one RGBA pixel from a flat byte buffer given width, x and y. rect builds a closed rectangle path from MoveTo, LineTo and Close segments, which are variants of the PathSegment enum.

## Command bounds
Lines: 20-218

The first group tests command_bounds, which returns a RunBounds value, an enum with Box, Empty and Anywhere variants. A stroked path reaches past its outline by its stroke, so a rectangle with a four pixel butt stroke grows on every side. A control test checks that a filled path stays on its outline. A shadow grows by three sigmas, and run_bounds takes a slice of command references and unions them.

Text is bounded by its glyph outlines, and a Clear command, which paints everywhere, makes a run span Anywhere. A let-else on RunBounds::Box destructures the variant or panics. Sprites, rotated sprites, faded layers, scissor and reset scissor are checked too: every painting command has a box and only state changes or whole surface commands report Anywhere, so a scissor is never dropped. Derived PartialEq and Debug on the enum let assert_eq compare and print boxes.

```mermaid
flowchart LR
A[DrawCommand] --> B[command_bounds]
B --> C[Box]
B --> D[Empty]
B --> E[Anywhere]
```

## Pixels, text bounds, fills and strokes
Lines: 220-575

rasterize takes a slice of command references, a width, a height and two scale factors, and returns an Option of bytes. One test compares rasterize_box, which draws a window of the surface at an offset, against the whole surface, and requires every pixel of the window to match its place in the larger image. Another checks that a Shadow paints the coverage in its own color, blurred past the edge, with nothing painted far away, while the plain shape stops at its edge.

The text bounds tests use bounds_text and check that bounds from the cache equal bounds outlined afresh through text_path and text_ink_bounds, that another position or size has its own bounds, and that empty text has none, which is cached too. Words are made unique so the process wide cache does not couple tests. A bold u test checks that a point contour in the glyph does not draw an umlaut.

A filled path paints inside and not outside. Gradient paths are tested with linear, radial and conic gradients built from GradientStop values, by comparing the red and blue channels at chosen pixels. A noise pattern paints only inside its shape. Dashed strokes leave gaps, a dash offset slides the pattern, and a negative phase wraps by the pattern length, as SVG does. Full and half arcs are a disc and the lower half.

```mermaid
flowchart LR
A[Path fill] --> B[Gradient]
A --> C[Pattern]
A --> D[Dash stroke]
A --> E[Arc]
```

## Text drawing, clipping and monospace
Lines: 577-778

ink scans a buffer for the box that has any alpha, using any as a flag and then_some to make an Option. text builds a Text command. The tests check that a longer string is wider, that left, center and right alignment move ink across the anchor, that text is vertically centered, and that a halo adds ink around a glyph.

A ClippedPath paints only inside every clip region and outside every cut region, so two overlapping discs with a small cut make a lens with a hole. A control checks that with no regions it matches a plain path. The mono tests check that the monospace family gives every character one advance while the body face does not, that code sequences like an arrow and a double colon keep one glyph per typed character instead of a ligature, that bold takes the bold file, and that mono falls to a script face where it has no glyph, as it does for Arabic.

## Missing scripts and host fonts
Lines: 780-899

MISSING_LIST is a static Mutex so tests that drain the process wide missing script list take turns. The lock is taken with unwrap_or_else and into_inner, so a poisoned lock from a failed test does not break the others. A Hebrew word is reported missing once, with its script and sample, while a covered script is never reported.

Tests of add_font_face take a FONT_GENERATION_TEST_LOCK and check that a host face routes its script and raises the font generation, that a face without the sample glyph is refused, and that an unknown script or bytes that are not a font are errors. A last test checks that a semi-transparent fill is straight alpha.

```mermaid
sequenceDiagram
participant T as Test
participant S as shape
participant M as Missing list
T->>S: Hebrew text
S->>M: record script
T->>M: take_missing_scripts
```

## Arabic shaping and bidi
Lines: 900-1029

Helpers nominal_gids and fonts_of read glyph identifiers and fonts from a Shaped value. KITAB and MARHABA are Arabic constants written as Unicode escapes. The tests check that the glyph count differs from the character count for Arabic but not for Latin, that Arabic uses cursive forms instead of nominal glyphs, and that a right to left run is reversed while a left to right run is not.

Mixed text picks its own fonts in bidi order. Latin labels are unchanged by shaping, and their width matches the sum of font advances. Bold Arabic uses the real bold face while bold Latin stays faux bold. Right aligned Arabic ends at the anchor, and a character no face covers still measures and draws without trouble.

## Serif, display and body families
Lines: 1031-1163

bitmap rasterizes one glyph for a font. The serif tests check that the Serif family draws its own face and sans does not, that bold takes a bold file, that a Text command with the serif family lays out in the serif face, and that serif Arabic joins in the serif face. A loop over tuples checks that the Display and Body families shape in their own faces and differ in width from sans. A coverage test confirms those faces carry Latin and all 37 assigned Arabic letters.

## Color runs and theme faces
Lines: 1165-1321

colored builds a Text command with color_runs. glyph_colors maps runs to colors for each glyph through the shaped clusters, and the test checks that a run inside right to left text colors the glyphs of its characters, even though visual order differs from logical order. Another test rasterizes three W glyphs with a middle run and checks that each glyph is filled in its own color.

The theme face test registers a face through the base crate's faces module, checks that text uses the generic serif before the file has loaded, then registers the bytes as an asset and checks that text uses a URL font and the font generation rises, so text repaints. A font with no weight axis is emboldened by stroking.

## Rotation and the shape cache
Lines: 1323-1441

word_turned builds a rotated Text command. A quarter turn swaps the bounds width and height, and a pixmap test checks that ink lands where the turned glyphs fall and not where they were. The shape cache test builds a ShapeCache with default, puts a shaped result under a generation pair, and checks that bold and size are separate entries, that a newer generation clears older entries, and that a result shaped under old fonts is not kept. A last test checks that cached shaping returns the same glyphs as fresh shaping.

```mermaid
stateDiagram-v2
[*] --> Empty
Empty --> Kept : put
Kept --> Empty : new generation
```

## Blur and layers
Lines: 1443-1519

The blur tests check that rasterize_blur_input gives the unblurred premultiplied coverage and a sigma scaled to device pixels, that is_blur tells blur commands from paths, and that a Blurred command of radius zero stays sharp. A scaled Faded layer is bounded where its scale and offset put it, and at scale one only the offset moves it.

## Emoji
Lines: 1521-1649

The emoji tests use helper functions emoji_text and distinct_colours. An emoji shapes into the Emoji face and paints its own colors even in black text, while Latin text stays one color. Family sequences joined by a zero width joiner become one glyph, and skin tones and presentation selectors stay with their emoji. Letters in a sentence stay Latin. An emoji has ink bounds, keeps its colors under a halo, paints at the text alpha, and draws within its advance so a following space shows.

The vector module's own code is defined elsewhere, and these tests are the executable description of how it behaves.
