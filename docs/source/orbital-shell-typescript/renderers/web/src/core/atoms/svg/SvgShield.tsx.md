## What this file is for
Lines: 1-24
SvgShield draws a shield icon, as an outline, filled, or filled with a check mark, for security or trust visuals. It belongs to the svg atom family. SvgShieldProps extends A11yProps with x, y, size, a variant of outline, filled or check, color, opacity, className, asRoot, width and height.

Two module-level constants hold the geometry as path strings: SHIELD_PATH, a closed outline made of cubic curves, and CHECK_PATH, three points forming a tick. Keeping the path data in constants means it is built once, not on every render.

## The component
Lines: 26-77
SvgShield is a React.FC with a default center at fifty and a size of one. The group applies a transform made of a translate and a scale. The translate subtracts fifteen and eighteen times the size, which are half the path's width and height, so the shield is centered on the given x and y whatever the scale.

The shield path is filled with the color when the variant is filled or check, and has no fill for outline. It always has a stroke with round joins. For check, a second path draws the tick in a diagram surface color, taken from the CSS variable surface-diagram, with round caps and joins, so it stands out from the filled shield.

```mermaid
flowchart LR
A[SHIELD_PATH] --> C[SvgShield]
B[CHECK_PATH] -->|check variant| C
C -->|asRoot| D[svg wrapper]
```

The ending is the usual choice between a standalone svg with a viewBox from width and height and the bare group. The attributes go to whichever is the outermost element. Marketing sections elsewhere in the crate use the shield for security claims.
