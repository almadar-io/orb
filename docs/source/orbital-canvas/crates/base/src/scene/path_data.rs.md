## What this file is for
Lines: 1-34
This file reads SVG path data strings, such as M 0 0 L 10 10, into the packet's PathSegment values, in the same way the web's Path2D reads them. It sits in the scene group of the canvas base crate. The public function parse_path_data takes the text and an Xf transform, which maps each point into the viewport as it is read, and returns Option<Vec<PathSegment>>. The doc comment explains the rules: every command works in absolute and relative form, quadratic curves are raised to cubics, arcs are converted to cubics, and malformed data rejects the whole path by returning None.

The function starts with a PathLexer over the bytes of the string, and state: the current point, the start of the subpath, the last cubic and quadratic control points for the smooth commands, and the current command as an Option<u8>. Two closures capture the transform: p maps a point and cubic_seg maps three points into a CubicTo segment.

```mermaid
flowchart LR
A[path text] --> B[PathLexer]
B --> C[parse_path_data]
C --> D[PathSegment list]
E[Xf] --> C
```

## The command loop
Lines: 35-127
The main loop skips separators, stops at the end, and reads a command letter if there is one. If there is no letter, the previous command repeats, which is how SVG lets several coordinate groups follow one command; if there was never a command the data is rejected. Relative commands, the lower case ones, add the current point to each coordinate through the pair ox and oy.

A match on the upper case byte handles each command. Z closes and returns to the start. M and L read two numbers with the question mark operator, which turns any missing number into an early None return, and after a move the implicit command becomes a line. H and V change one coordinate. C and S read control points, with S reflecting the previous second control point. Q and T read a quadratic control point and elevate it to a cubic using the two thirds rule. A reads radii, rotation, two flags and an end point, draws a straight line when a radius is zero, skips drawing when the end equals the start, and otherwise calls arc_to_cubics. Anything else returns None. Matching on byte literals such as b'Z' compares a u8 directly, and the tuple assignment form like (cx, cy) = start updates two variables at once.

## The lexer
Lines: 129-208
PathLexer is a struct that holds a borrowed byte slice with a lifetime, and an index. The impl uses an anonymous lifetime, written as an underscore, because no method needs to name it. The method done tests for the end. The method skip_separators advances over whitespace and commas. The method command returns a letter, but not e or E, which can only be a number's exponent.

The method number hand parses a number: an optional sign, digits, an optional fraction, an optional exponent, counting digits so that a lone dot is rejected. It builds a small closure, at, that reads a byte safely with get and copied, so no index can panic. The text between begin and the end index is then handed to from_utf8 and parse, which converts to f32. This parses forms like 1-2 or .5.5 correctly, because each number ends where the next one begins. The method flag reads exactly one character, zero or one, because SVG allows flags to abut the next value.

## Arcs as cubic curves
Lines: 210-280
The type alias Cubic names a triple of points. The function arc_to_cubics implements the endpoint-to-centre conversion from the SVG specification, section F.6.5, which the doc comment names. It takes the start and end, radii as mutable parameters, a rotation and the two flags. It rotates the half distance into the ellipse frame, scales the radii up if they are too small for the endpoints, computes the centre with a sign chosen by whether the flags are equal, and then finds the start angle and the sweep angle with an angle closure based on atan2. The sweep is adjusted by a full turn to match the sweep flag.

The arc is cut into pieces of at most ninety degrees, and each piece becomes a cubic whose control points lie along the tangent at each end with the standard length factor of four thirds times the tangent of a quarter of the step. Two closures, on and tangent, evaluate the point and tangent at an angle. The last piece is forced to end exactly at the requested end point to avoid drift. The function returns a Vec of cubic triples.

```mermaid
flowchart LR
A[Endpoints and flags] --> B[Centre and angles]
B --> C[Pieces under 90 degrees]
C --> D[Cubic control points]
```

## Bounds, rectangles and tests
Lines: 282-345
The function path_bounds returns the smallest rectangle holding every point of a path, including curve control points. It keeps an Option of four floats and a closure add that updates it, which needs a mutable capture. It matches the segments by value, using an or-pattern for MoveTo and LineTo, and returns None when there are no points, mapping the tuple to a Rect at the end with Option::map.

The function axis_rect decides whether a path is one closed axis aligned rectangle. It collects the corner points with match guards that require the MoveTo first, LineTo afterwards and Close only last, and returns None for anything else. It drops a repeated start point, requires four corners, checks each edge is purely horizontal or purely vertical, using a boolean not-equal as an exclusive or, and requires positive width and height. The bool method then_some turns the final test into an Option.

The tests cover absolute and relative commands, smooth cubics reflecting the earlier control point, quadratics elevated to cubics, arcs that end exactly at their endpoints on the correct side, the spec edge cases for zero radius, equal endpoints and radii too small, compact number and flag syntax, rejection of malformed data and the transform. Other modules of the crate call parse_path_data, path_bounds and axis_rect; the file does not show which.
