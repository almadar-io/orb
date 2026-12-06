## What this file is for
Lines: 1-5
This file adds the directory operations to the fs family: mkdir, rmdir, listing, glob walks and mktemp. It is a child module of ops and starts with use super::*, so it sees the Cx context, the argument readers, FsMode, and helpers such as locate, allow, resolve and obj. It contains one impl block, impl<'a> Cx<'a>, which extends a struct defined in the parent with more methods. Rust allows several impl blocks for one type across files of the same crate, and the pub(super) visibility keeps these methods callable only from ops.

## mkdir and rmdir
Lines: 6-67
mkdir locates the target for the Create mode without following the last symlink, reads an optional recursive flag and optional mode, and when recursive checks the Create grant on every missing ancestor, using the ancestors iterator of a Path. A recursive create cannot therefore make directories outside what the grant covers. It uses fs::DirBuilder with recursive set, applies the mode on unix with a cfg attribute on a statement, and calls created_mode so Windows gets its read only attribute.

require_tree_removable walks a directory recursively and demands the Remove grant for every entry before anything is deleted, so a recursive rmdir is all or nothing from the grant's point of view. rmdir refuses a path that is not a directory and points to os/remove, then removes the tree or the empty directory. The if else expression is followed by .map_err, which works because the whole expression yields an io Result.

## Listing and glob
Lines: 69-185
list_dir reads the directory, collects name and kind pairs, sorts them so the answer is deterministic, and builds an entries array of objects. glob first tries to read its argument as an AnchoredPath from a value, which routes to anchored_glob. Otherwise it makes the pattern absolute and lexical and calls expand.

anchored_glob handles patterns under a boot resolved anchor such as the home directory or an environment variable. It refuses an empty pattern or an unset environment variable, resolves the anchor root and the pattern through the anchors, expands, and answers paths relative to the anchor, using strip_prefix and a filter_map that drops anything outside. The doc comment explains that the prefix need not be granted because a narrow anchored grant covers it and every match is checked.

expand splits a pattern into a fixed prefix and wildcard components. It counts the components after the first wildcard and notes a double star for deep matches. When check_prefix is set it requires read access to the fixed prefix. It then gets a matcher from OsGrants::host_read_matcher, a grants value built from the pattern itself, considers the prefix and walks the tree. Results are sorted and deduplicated.

```mermaid
flowchart LR
A[glob] --> B[anchored_glob]
A --> C[expand]
B --> C
C --> D[consider]
C --> E[walk]
E --> D
```

## consider, walk and mktemp
Lines: 187-269
consider adds a path to the results only if both the pattern matcher and the program's grants allow reading it, and, after resolving symlinks, the real path is allowed too. walk is a recursive function over directory entries with a level counter and an optional maximum level, where None means unlimited, as for a double star. Children are sorted so output is stable. is_none_or on an Option is a small standard helper that returns true for None.

mktemp validates that the prefix is a plain file name prefix (no separators, NUL, drive mark, dot or dot dot), takes a base directory from the second argument or the system temp directory, and locates it for Create. It then tries up to 64 times to find an unused name: it mixes a time stamp, a sequence number from the static TEMP_SEQ and the process id with a multiply and xor shift scramble to get a 64 bit value, formats it as sixteen hex digits, and opens the file with create_new and mode 0o600, which fails if the name exists. Using create_new makes the check and creation one atomic step, so there is no race between choosing a name and creating the file.

The os answerer reaches these methods through Cx::run in the ops module. Files and metadata have their own sibling modules with the same pattern.
