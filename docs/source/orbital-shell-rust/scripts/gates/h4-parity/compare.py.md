## What the script is for
Lines: 1-18
compare.py is the judge of the h4 parity gate. Its docstring says it reads the run log in the output folder and fails on three things: a capture failure for a behavior that is not in the skip file, an incomplete run, and a pair whose delta is above its recorded baseline plus a slack that defaults to 0.5. With the record flag it writes the baseline from the run instead of checking it.

The script reads its three positional arguments directly from sys.argv: the output folder, the baseline file and the skip file. The record flag is detected by testing whether the string is in sys.argv. The slack is read from the H4_SLACK environment variable with os.environ.get and converted with float. The script has no functions and runs top to bottom, which is common for small gate scripts.

The skip file is read only if it exists. Each non blank line that does not start with a hash is split once at the first space with str.partition, giving a behavior name and a reason, and stored in a dict. A skip file is how a known broken behavior is excluded from the gate without hiding that it was excluded.

```mermaid
flowchart LR
A[run log] --> D[compare]
B[baseline tsv] --> D
C[skip file] --> D
D --> E[exit status]
```

## Reading the run log
Lines: 19-43
Four containers are created in one tuple assignment: deltas, fails, jobs and no_route. The script walks every line of the run log. Regular expressions with re.match classify each line. A line that names a pair image followed by delta and a number gives a behavior and theme pair and its delta, stored as a float under a tuple key. A line that looks like a word ending in underscore FAIL with two more tokens records a failure kind for that behavior and theme. A NO_ROUTE line adds the pair to a set and continues, which means such a behavior has no route page to compare. A jobs line records how many pairs the run was supposed to produce.

When the record flag is on, the script builds the rows from the sorted deltas and leaves out pairs that failed and behaviors that are skipped. It writes each row as behavior, theme and the delta with one decimal, separated by tabs, to the baseline path, prints how many rows were recorded and exits with status zero. The with statement closes the file when the block ends.

The tab separated format makes the baseline easy to read in a diff, so a reviewer sees which pair changed and by how much.

```mermaid
stateDiagram-v2
[*] --> Reading
Reading --> Recording : record flag
Reading --> Checking : no flag
Recording --> [*]
Checking --> [*]
```

## Checking against the baseline
Lines: 44-72
Outside record mode the script loads the baseline into a dict keyed by behavior and theme, accepting only lines with exactly three tab separated fields. It then builds a list of problems. Every capture failure of a behavior that is not skipped is a problem. If a jobs count was seen, and the number of deltas, failures and missing routes is below it, and no real failure explains the gap, the run is reported as incomplete with a hint to rerun to resume.

For each sorted pair that is not skipped and did not fail, it reports a problem when there is no baseline row, asking for one to be recorded, or when the delta exceeds the baseline plus the slack, reported as a regression with the numbers formatted to one decimal. The improved count is a generator expression with sum, counting pairs whose delta is lower than the baseline by more than the slack.

The summary line prints counts of pairs, failures, skipped behaviors, behaviors with no route page and improvements. The names with no route page are printed on one line, and each problem is printed with the word FAIL. If anything improved, a note asks the author to lower the baseline in the same commit, which ratchets the gate tighter over time. The exit status is one when there are problems and zero otherwise, which is how a shell script or release check consumes the result.

Other files in this folder produce the lines it reads: composite.py prints the delta lines, cdp_shot.mjs prints the capture statuses, and summary.py reads the same log for a human report.

```mermaid
flowchart LR
A[deltas] --> D[problems]
B[failures] --> D
C[baseline plus slack] --> D
D --> E[exit one or zero]
```
