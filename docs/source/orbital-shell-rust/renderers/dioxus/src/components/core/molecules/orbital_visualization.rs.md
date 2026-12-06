## What this file is for
Lines: 1-22
This file renders the orbital-visualization pattern, a glowing shape that looks like an atomic orbital and grows more complex as a program grows. It uses CSS styles built as strings and draws no SVG.

BOX is a constant class string that removes background, rounding and shadow. OrbitalVisualizationRenderer is a unit struct with an associated NAME. OrbitalConfig is a plain struct holding a static name, a series number, a lobe count, a has_node flag and a scale. The type &'static str is a string slice that lives for the whole program, which fits literal names.

```mermaid
flowchart LR
A[complexity] --> B[config_for]
B --> C[sphere]
B --> D[dumbbell]
B --> E[cloverleaf]
```

## Picking a config
Lines: 23-72
config_for turns a complexity number into a config with an if else chain, from 1s Orbital up to 4f Orbital. The tuple is destructured in a single let, with the integer literals inferred as u8 from the struct fields.

calculate_complexity takes Option<&Value>. It uses let else to return 1.0 when there is no object. Otherwise it reads dataEntities, traits and the pages in ui, sums each page's sections with map and sum, and returns entities times three, pages times two, traits times two, plus sections. color and glow format CSS variable strings for the series.

## The three shapes
Lines: 73-172
sphere, dumbbell and cloverleaf each return an Element and take the config by shared reference, the size and an animated flag. Each builds long CSS style strings with format, which interpolates names and expressions in braces. The animation text is chosen with if, giving a pulse or a rotation.

dumbbell makes two lobes and an optional center node. cloverleaf maps a range of lobe indexes to styles. The angle is computed in radians, and cos and sin give the x and y offset from the center. The styles are collected into a Vec<String> and drawn with a for loop in rsx. Splitting the drawing into plain functions keeps render short.

## The render method
Lines: 173-261
render picks complexity from the complexity prop, or from the schema through calculate_complexity. It matches the size string to a pixel size, then reads the showLabel, animated and onClick options. clickable is true when onClick exists, which also sets role button and tabindex using then_some.

The shape is chosen by a match on the lobe count: 2 gives dumbbells, with two more at other angles when has_node, 4 or 6 gives a cloverleaf, and anything else a sphere. The alternation pattern 4 or 6 uses the vertical bar. Both rsx arms and function results are Elements, so the match arms agree on a type. The title and subtitle are typography specs.

```mermaid
stateDiagram-v2
[*] --> Sphere : lobes 1
[*] --> Dumbbell : lobes 2
[*] --> Cloverleaf : lobes 4 or 6
```

## The tree and how it is used
Lines: 262-279
The rsx has a root div with an onclick that sends the onClick event to the sink, an inner perspective box with a blurred glow and the shape, an optional label drawn through the registry, and a style element with keyframes for pulse and rotate. Literal braces in rsx strings are doubled. The registry maps orbital-visualization to this renderer, and cn, pattern_spec and the helpers come from the renderer module and orbital_core.
