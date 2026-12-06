## What this file is for
Lines: 1-27
DayCell is a calendar header atom in the web renderer. It shows a short weekday name and the day number, with a highlight when the day is today. It is a client component and sits beside other calendar atoms such as TimeSlotCell.

The imports bring in Box and Typography for layout and text, cn for class names, pressableProps for keyboard and click handling, and useFormatLocale from the translation hooks. The DayCellProps interface extends A11yProps and adds date, isToday, onClick and className. The comment on date explains that a dynamic render may pass undefined, so the prop is optional.

## Safe date and click handling
Lines: 29-45
DayCell is a plain function that returns React.JSX.Element. The parameters use destructuring with a default of false for isToday, and rest gathers the remaining props.

The safeDate value guards against bad input. It uses instanceof to check for a Date and Number.isNaN on the time value to reject invalid dates, and falls back to the current date otherwise. A narrowing check like this lets TypeScript treat the value as a real Date afterwards.

handleClick is wrapped in useCallback, a hook that keeps the same function identity between renders until its dependency list changes. The weekday abbreviation comes from Intl.DateTimeFormat using the locale from useFormatLocale. The press variable is built by pressableProps, which is defined elsewhere, and receives undefined when there is no onClick.

```mermaid
flowchart LR
A[date prop] --> B[safeDate]
B --> C[Intl format]
B --> D[handleClick]
C --> E[Typography]
```

## Markup
Lines: 46-84
The outer Box combines classes with cn: padding, centering, a hover background and, when isToday is true, a tinted background. The expression isToday and string is a short circuit, which yields false when the flag is off, and cn ignores falsy values.

The press props and the passthrough props are spread onto the Box. The aria-label uses the nullish coalescing operator to prefer a caller label, then a full date string when the cell is clickable. Inside, one Typography shows the abbreviation and a rounded Box holds the date number, filled with the primary color on today.

Elsewhere in the crate, calendar molecules lay out rows of these cells. Their code is not in this file.
