## What this file is for
Lines: 1-31

This file resolves a theme's motion tokens into numbers that native shells animate. Its header says it is the twin of canvas_theme. The web reads motion values straight from CSS variables, but iOS and Android animate numbers, so this module parses the CSS transform strings once in the core and no shell parses a CSS transform itself. A token outside the declared vocabulary keeps the base shape and is logged, never guessed.

MotionShape is a small Copy struct holding a uniform scale, a translation in x and y, and a flag inline_signed that says the x translation flips under right-to-left layout. It derives Serialize with camelCase names. It has an associated constant IDENTITY, which means no change.

## Output types and base values
Lines: 33-91

MotionShapes holds ten shapes, one per surface such as modal, popover, toast and page enter, and the enter rise, scale and slide. ResolvedMotion holds the default entry animation, a stagger in milliseconds, and the shapes. It is what the kernel snapshot calls motion.

The public module base holds the values a theme gets when it declares no motion token, taken from the web package's base CSS. It has a const fn named shape, a function that can be evaluated at compile time, which lets each base value be a const. For example the modal enter is a scale of 0.96 and a vertical shift of 0.96 times 8, because CSS composes a scale before a translate.

## Parsing a CSS transform
Lines: 93-210

TransformError is a tuple struct that wraps a message. parse_transform loops over the text. For each function it finds the open parenthesis, finds the matching close with matching_paren, splits the arguments with split_args, and matches on the function name together with the argument slice. The match on a tuple of a name and a slice pattern accepts translateX with one argument, translate with one or two, translateZ, and scale with one argument or two equal ones. Any other shape returns an error naming it.

translate applies a shift scaled by the current scale, which is why order matters as in CSS, and it refuses mixing a signed and an unsigned x translation. length accepts zero, a px value, or the calc form that multiplies by the slide-sign variable on the x axis only. number rejects non-finite values with filter and ok_or_else. matching_paren tracks depth through char_indices, and split_args splits at top-level commas. These functions return Result, and the question mark operator carries errors up.

```mermaid
flowchart LR
A[parse_transform] --> B[matching_paren]
A --> C[split_args]
A --> D[translate]
D --> E[length]
E --> F[number]
```

## Resolving a theme
Lines: 230-273

shape_or_base takes a name, an optional token and a fallback. With no token it returns the fallback. A parse failure logs a warning with tracing and returns the fallback, using unwrap_or_else with a closure that destructures the TransformError in its parameter. Because MotionShape is Copy, returning the fallback copies it with no ownership problem.

resolve_motion reads the motion axis from the ThemeTokens by chaining Option methods, with a default empty token set when none is declared. The stagger is read with css_time_ms from the base schema, with a warning and the base value when it is not a CSS time. It then fills ResolvedMotion by calling shape_or_base for each of the ten surfaces.

## Tests and how the crate uses this file
Lines: 275-414

The tests read a JSON fixture of the web's base CSS and check that each base constant equals the parsed CSS value, so the constants cannot drift from the web. They check left-to-right composition, the inline sign on the x axis only, a list of transforms outside the vocabulary that must be refused, a theme that overrides some shapes while a bad token keeps the base, and a theme with no motion resolving to the base and serialising with camelCase names. The kernel snapshot calls resolve_motion, and the iOS and Android shells read the result. Those callers are defined elsewhere.
