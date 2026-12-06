## What the script is for
Lines: 1-18
This script prints a human readable report of an h4 parity run. Its docstring says it shows, per behavior, the worst theme delta, the failures, and the behaviors above a threshold. Where compare.py decides pass or fail against a baseline, this script gives a developer the whole picture of a run so they know what to look at first.

The imports are collections, os, re and sys. The output folder is the first argument. The threshold is the second argument converted to a float, with a default of 3.0 when it is absent. Two defaultdicts are created. A defaultdict creates a missing value on first access, so deltas[name] is a dict and fails[name] is a list without any setup code.

The script reads the run log line by line. A line that names a pair and a delta is parsed with a regular expression whose groups are the behavior and the theme, and the delta is stored in a nested dict. A line shaped like a word ending in FAIL with two tokens adds a failure of the form kind colon theme under the behavior. The same line format is used by compare.py, so the two scripts agree on the log.

```mermaid
flowchart LR
A[run log] --> B[deltas by behavior]
A --> C[failures by behavior]
A --> D[no route set]
```

## Routes, web status and ranking
Lines: 19-29
The set of behaviors with no route page is built with a set comprehension that applies re.match to each line of the log, keeping the behaviors whose line carries the NO_ROUTE marker. The log is opened a second time here, which is simple for a small file.

For web status, the script lists the files in the output folder and looks only at those ending in .chrome.log. Each holds the output of cdp_shot.mjs for one behavior and theme. If the text does not begin with WEB_OK, the page did not settle, so the script takes the behavior and theme from the file name, using slicing to drop the suffix and rsplit with a limit of one, and records the first word of the text, or EMPTY when there is none.

The names are the union of behaviors that have deltas and behaviors that have failures. For each name the worst delta is the maximum of its theme deltas, or 999 when it has none, a sentinel that sorts a behavior with no delta to the top. The list of pairs is sorted from worst to best with reverse set to True.

```mermaid
flowchart LR
A[chrome logs] --> B[web not settled]
C[deltas] --> D[worst per behavior]
D --> E[sorted list]
```

## Printing the report
Lines: 30-45
The report starts with the number of behaviors and the total number of pairs, found by summing the sizes of the nested dicts. Then it prints sections with a double equals heading. The failures section lists each behavior with its sorted set of failure kinds. The no route section prints the names on one line. The web not settled section lists each behavior and its themes with their first word.

The worst delta section prints only behaviors above the threshold. Each line shows the delta right aligned with one decimal, the behavior and, in parentheses, the theme with the highest delta, found by max with a key argument that looks values up in the dict. The last section lists the clean behaviors, those at or below the threshold on every theme, in ascending order on one line.

The script exits normally in every case. It never fails a build; that is the job of compare.py. It is a reading aid, which is why it prints rather than returns a status.

```mermaid
flowchart LR
A[Failures] --> E[Report]
B[No route] --> E
C[Web not settled] --> E
D[Worst deltas] --> E
```
