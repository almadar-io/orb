## What this file is for
Lines: 1-22
ZoomLegend is a React component in the AVL organisms folder. It is a collapsible overlay that explains the symbols the user sees at the current zoom band of the FlowCanvas. AVL is the visual language for orbitals, so the legend teaches its glyphs, such as the entity circle and the guard diamond.

The file imports useState from React, the useTranslate hook and the ZoomBand type. The props interface ZoomLegendProps has a single required field, band. A second interface, LegendItem, is private to the file because it is not exported. Every field except icon is optional: a labelKey for a translated label, a literal code string for operator names, and a tint for a CSS colour. Making fields optional lets one type describe two kinds of row.

```mermaid
flowchart LR
A[ZoomBand] --> B[BAND_LEGENDS]
C[LegendItem] --> B
B --> D[ZoomLegend]
```

## The legend table
Lines: 23-59
BAND_LEGENDS is a Record keyed by ZoomBand whose values are arrays of LegendItem. Because the key type is a union of string literals, the compiler requires all four bands to be present. The icons are Unicode escapes, written as sequences such as a surrogate pair for the antenna emoji.

The system band lists the entity, field types, state chain, page and event wire. The module band adds persistence, effects and emit and listen markers. The behavior band uses the tint field to colour initial, terminal and hub states with CSS variables for success, error and info. The detail band uses the code field for the effect names render-ui, set, persist and emit, plus the at sign for a binding. These effect names are strings from the file; their meaning in the language is defined elsewhere.

## The component
Lines: 61-88
ZoomLegend is an arrow function typed React.FC<ZoomLegendProps>. useState starts collapsed at true. useState returns the current value and a setter, and calling the setter schedules a re-render. The items for the band are looked up by indexing BAND_LEGENDS.

The button toggles collapsed with the negation of the current value and shows a translated label that reads either legend or hide. The list is rendered only when not collapsed. Each row maps an item to a div with the icon in a span, which applies a colour through an inline style only when a tint exists, and a label that is the translated key or else the literal code. The ternary item.labelKey ? t(item.labelKey) : item.code picks between the two kinds of row.

Setting displayName on the last line keeps the component named in debugging tools.

```mermaid
stateDiagram-v2
[*] --> Collapsed
Collapsed --> Expanded : click button
Expanded --> Collapsed : click button
```

## How the rest of the crate uses it
Lines: 88-88
The organisms index re-exports ZoomLegend and its props. FlowCanvas places it in a corner of the canvas and passes the current zoom band. The legend owns only its collapse state. The translation keys it uses, such as zoomLegend.fieldTypes and avl.glyph.entity, are resolved by the translation provider, which is defined elsewhere.
