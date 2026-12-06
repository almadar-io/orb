## What this file is for
Lines: 1-51

MatrixQuestion is a React molecule in the web renderer of the TypeScript shell. It is a survey grid: each row is a question, each column is an answer choice, and each cell holds a radio button. It is the multi row cousin of LikertScale, and it uses the same default five point set.

MatrixRow has an id and a label. MatrixColumn has a value that is a number or a string, and a label. MatrixQuestionProps extends A11yProps with a title, rows, optional columns, a values record keyed by row id, an onChange callback that receives a row id and a value, a changeEvent typed EventEmit with a row id and a value, a disabled flag, a size of sm or md and a className. DEFAULT_MATRIX_COLUMN_KEYS is an exported readonly list of values with translation keys, so the labels are translated when used.

```mermaid
classDiagram
MatrixQuestionProps --> MatrixRow : rows
MatrixQuestionProps --> MatrixColumn : columns
MatrixQuestionProps --> EventEmit : changeEvent
```

## Size styles
Lines: 52-64

sizeStyles is an object with an sm entry and an md entry, each holding a cell class, a radio size and a label class. The radio sizes are written with as const, which keeps them as the literal types sm and md instead of widening them to string, so they can be passed to the Radio size prop. The whole object also ends with as const, which makes it read only.

## The component and its handler
Lines: 65-95

The component destructures its props with defaults and looks up the style set by size. Rows and values are guarded against undefined with the nullish coalescing operator. The columns are the caller's or the default keys mapped to translated labels.

handleChange is a useCallback. It does nothing while disabled, calls onChange with the row id and value, and emits UI followed by the change event with the same pair.

## The table
Lines: 96-192

The root is a Box with the passthrough props. An optional title is an h4. The table sits inside a horizontally scrolling Box that has a group role, a tab index so keyboard users can scroll it, and a translated aria-label. The table itself is built from Box components with the as prop set to table, thead, tr, th, tbody and td, so the primitives render real table elements.

The header row has an empty first cell and one column header per column. Each body row alternates a faint background by the index parity, and starts with a row header cell holding the row label. Each remaining cell holds a Radio. The radio's name is built from the row id, so each row is its own radio group. Its id also includes the column value. checked is true when the selected value for the row is defined and equal to the column value. Its aria-label combines the row and column labels, so a screen reader can name each radio without the header cells in view.

The file sets displayName. Survey and assessment forms in the renderer use this component, and the Radio and Box atoms are defined in the renderer core.

```mermaid
flowchart LR
A[rows] --> C[table body]
B[columns] --> C
C --> D[Radio per cell]
D --> E[handleChange]
E --> F[onChange and event bus]
```
