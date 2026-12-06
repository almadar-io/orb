## What this file is for
Lines: 1-35
DateRangeSelector is a button group of preset periods such as 1W, 1M, 3M and 1Y. The header separates it from DateRangePicker: there are no calendar inputs and no custom dates, so DateRangePicker is the one to use when the user needs an arbitrary from and to range.

The imports are A11yProps, React, cn, Button and HStack from the core barrel and domPassthrough. DateRangeSelectorOption is a pair of a label and a value. DEFAULT_OPTIONS lists four options whose values are week, month, 3months and year. These values match the span values of the CalendarGrid in the same folder, so a selection here can drive that grid directly.

DateRangeSelectorProps extends A11yProps and has optional options, a selected value, an onSelect callback and className.

```mermaid
classDiagram
DateRangeSelectorProps --|> A11yProps
DateRangeSelectorProps --> DateRangeSelectorOption : options
DateRangeSelector --> DateRangeSelectorProps
```

## The component
Lines: 37-61
DateRangeSelector is an arrow function with defaults: the options list and a selected value of month. It renders an HStack that forwards DOM attributes and merges the class name, and maps each option to a small Button. The selected button uses the primary variant and the others use ghost. The click handler calls onSelect with the option's value through optional chaining, so the component works with no handler.

The component keeps no state. It is controlled: the parent owns the selected value, and the button only reports a choice. This is called a controlled component, and it makes the data flow one way. Because each button is keyed by option.value, the values must be unique. displayName is set at the end.

```mermaid
sequenceDiagram
participant U as User
participant S as DateRangeSelector
participant P as Parent
U->>S: click 3M
S->>P: onSelect 3months
P->>S: selected 3months
```

## How the rest of the crate uses it
Lines: 60-60
The molecule has no event bus access of its own, so a trait cannot listen to it directly. A wrapper or pattern entry elsewhere has to map onSelect to an event if the selection should reach a trait. The Button and HStack atoms are defined elsewhere in the core barrel.
