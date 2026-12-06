## What this file is for
Lines: 1-110
This is the bootloader repair path of the orb update command. When no installed program can answer the update command, the bootloader installs the two packages the update program itself needs, the core package and the std package, and hands the command to std-orb-packages. Each package comes from a lockfile pin if one names it, otherwise from the npm registry. The header explains the rule: core's newest stable, non deprecated version that provides a language this orb reads, then std's newest version whose language range admits the language core provides.

The top constants name the registry, the lockfile, a size cap on tarballs, an entry cap and a staging folder. BOOT_PACKAGES is a constant array of two names. Pin is a record of name, version, url and integrity, deriving Deserialize and Serialize from serde and also Clone, PartialEq and Eq. Lock, Packument, LanguageBlock, Dist, Contract and Manifest are serde shapes of the lockfile and of an npm packument. The rename attribute maps camel case JSON keys, and flatten on the Manifest contract field lifts the contract keys up into the manifest object.

Need is an enum with a lifetime parameter: Reads means core must provide a language this orb reads, and Language carries a borrowed string slice for the core language a package range must admit. The lifetime a ties the enum to the string it borrows.

Contract has two methods. blocks returns an iterator over the four optional blocks by flattening an array of options, which skips the None values. meets matches on Need and uses language_satisfies for the check. predates says whether a manifest is older than the contract.

```mermaid
flowchart LR
A[Packument] --> B[Manifest]
B --> C[Contract]
C --> D[LanguageBlock]
C --> E[Need]
```

## Lockfile and version picking
Lines: 111-189
installed_contract reads a package's package.json under node_modules and returns Ok(None) when the file is missing, matching the error kind; other I/O errors bail. The with_context call from anyhow attaches a message built lazily by a closure. predating walks the lockfile pins, skips the boot packages and collects those whose installed manifest predates the contract.

read_lock returns an empty vector if the lockfile is missing. pinned finds one pin by name. record rewrites the lockfile: it keeps other pins, adds the new one, sorts by name, creates the directory and writes pretty JSON with a trailing newline.

stable parses a version into a tuple of three numbers using the question mark operator on Option and Result through ok, and checks that no fourth part exists with then_some, so prereleases and four part versions are rejected. pick takes a packument text and returns the best Pin through an iterator chain: filter out deprecated, keep stable versions, keep those that meet the need, require an integrity string, and take the maximum by the version tuple. A final ok_or_else builds a coded error that differs per Need.

## Verified unpacking and swapping
Lines: 190-252
unpack takes a Pin, tarball bytes and a target directory. It hashes the tarball with sha512, encodes it as base64 and compares it with the pin's integrity, failing on mismatch before touching the disk. It decompresses with a size cap, lists tar entries with an entry cap, and requires every path to start with package slash, using let else with bail. Files are written into a staging folder, with Unix permissions set under a cfg(unix) block, executable files getting 0o755. Then swap_in moves the staging folder into place.

swap_in moves any existing package aside to a backup, renames the staging directory to the target and removes the backup. If the rename fails it restores the backup, so the store never holds neither version. remove_dir_if_present treats NotFound as success. These functions show how fallible steps are ordered so that failure leaves the old state intact.

## Network, platform and hand off
Lines: 253-307
get fetches over https only, using the ureq crate, mapping HTTP status and transport errors into strings. It reads through take to cap the bytes at the limit plus one, then checks the length, which prevents an unbounded download. HANDED_OFF_ENV names an environment variable set when an older orb hands a run to a newer one, so the newer one does not hand off again.

platform_package matches a tuple of operating system and architecture constants from std::env::consts to the name of the platform orb package, returning an Option. newer_orb looks in the store for that package, reads its version and returns the binary path only when the installed version is a newer stable release than the running one and the binary file exists. It uses the cfg! macro to pick orb.exe on Windows. packument fetches the registry document, replacing a slash in a scoped name with an encoded form, and install downloads a pin and unpacks it.

```mermaid
sequenceDiagram
participant R as repair
participant G as get
participant K as pick
participant U as unpack
R->>G: packument url
G-->>R: text
R->>K: choose version
K-->>R: Pin
R->>U: tarball and Pin
```

## The repair routine
Lines: 308-361
repair takes a slice of directories to consult and the user store, and returns the pins installed with their file counts. For each boot package it works out the need: core must meet Reads, std must meet the language the installed core provides, obtained through a closure core_language that wraps installed_language. It searches the directories for a lockfile pin, installs that pin, checks whether the installed contract meets the need and continues if so. If not, it picks from the registry, installs into the right target and records the pin.

Afterward it sweeps each directory and the store once, using a vector of already swept paths, replacing every pinned package whose manifest predates the language contract with the registry's newest version that admits the installed core's language.

## Tests and how the crate uses this file
Lines: 362-611
The tests build tar archives by hand: tar_entry writes a 512 byte header with an octal mode, size and checksum, and tarball adds the end blocks and gzips. They cover a verified tarball replacing a package and keeping modes, refusal of a wrong digest, an escaping path or a path outside package, version picking for std and core, lockfile record and pin, https only fetching and the stable parser, the predating sweep, the newer_orb hand off rules, and swap_in success, restore on failure and first install.

Outside this file, the orb update command and the program bootloader in orbital-cli call repair, pinned, record, unpack, platform_package, newer_orb and HANDED_OFF_ENV. The utils module declares this file as pub(crate) mod bootstrap.
