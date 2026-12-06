## What this file is for
Lines: 1-147
This is the sys family of the native OS host: the monotonic clock, users and groups, system information such as cpu, memory, disks and network, and desktop actions. It is the parent of the child modules info, power, desktop, tests and, on windows, windows. The module comment states the policy: information a host cannot provide answers unsupported with the reason and no value is invented, reads are bounded by MAX_READ of one mebibyte, and cpu-usage is a single reading of cumulative counters. Desktop actions run fixed tools with an argument array and never a shell.

The first helpers are err, unsupported, a const generic object builder, num and text, and two small number helpers: round1 rounds to one decimal and percent_of guards against a zero whole. missing turns a not-found io error into an unsupported error that says the file is not available on this host, and otherwise defers to io_error from net.rs. read_small opens a file, limits it with Read::take and reads to a string, so a huge or endless file cannot exhaust memory. read_trimmed and read_f64 give Option versions that swallow errors, and dir_names lists and sorts a directory.

sys_kind maps each operation to the SysKind grant it needs, and desktop_kind does the same for desktop actions. sys_label and desktop_label give the names used in denial messages. These are plain matches that return an Option, so an operation outside the groups needs no grant here.

## The procfs parsers
Lines: 149-377
procfs is an inner module of pure parsing functions for the Linux kernel's text files. The attribute cfg_attr with allow dead_code silences warnings on macOS, where they are unused. Being pure functions of a string, they are checked against fixtures on any host.

cpu_percent reads the first line of /proc/stat, collects the ticks with collect into an Option of Vec, and computes the busy percentage from total and idle, where idle adds iowait. memory reads MemTotal and MemAvailable and falls back to free plus buffers plus cached when the kernel has no MemAvailable. ProcessStat derives Debug and PartialEq and holds the fields of /proc/pid/stat. process_stat finds the name between the first open and the last close parenthesis, because the name may itself contain spaces and parentheses, and then indexes the remaining fields by their documented numbers. cmdline splits NUL separated arguments, boot_time reads btime and uptime reads the first word.

mounts parses /proc/mounts, skips virtual file systems through is_virtual, and builds an object per mount. fs_type_for picks the mount whose point is the longest prefix of a path. disk_io keeps only physical disks, judged by name, and multiplies sectors by 512. net_dev skips loopback and parses the counters. default_gateway reads the hex gateway of the route with destination zero and converts it with little endian bytes into an Ipv4Addr.

```mermaid
flowchart LR
A[proc text] --> B[procfs parsers]
B --> C[Value objects]
B --> D[ProcessStat]
```

## Data types and platform glue
Lines: 379-452
Iface holds a name, MAC, up and running flags. Process is the row of os/process-list and its doc comment explains that memory, cpu time and start time are Option values, because a host may refuse them for a process the asker does not own, and args is empty when unreadable. process_is_own is defined for unix, using the platform module's process_owner against getuid, and for windows through the windows module. filetime_unix_seconds and filetime_seconds convert Windows file-time ticks. The windows module is only compiled on windows.

procargs2 parses the macOS KERN_PROCARGS2 buffer: a four byte argument count, the executable path, NUL padding and then the arguments. It uses split_first_chunk to read the count as a fixed array, which is a safe way to slice bytes.

## The macOS native module
Lines: 454-817
This module is compiled only on macOS and calls libc directly, in many unsafe blocks. process_args asks sysctl for the maximum argument size and then for the arguments of one pid. process_owner reads a short BSD info record with proc_pidinfo. other_users_process is for a process the asker does not own: it reads the short record and the kernel's process entry for the start time, and answers a Process with no memory, cpu time or arguments. processes lists every pid with proc_listallpids with extra room for processes started between the two calls, reads the full records, and converts mach ticks to seconds with the timebase.

The rest of the module covers sysctl_into, a generic function that fills any T from a named sysctl, cpu_percent through host_statistics, memory through hw.memsize and vm statistics, uptime from kern.boottime, mounts from getmntinfo with a slice built by from_raw_parts, an interface walk over the getifaddrs linked list including the link layer address, connected and filesystem_of using statfs. Each unsafe block is a call whose inputs this function prepared; the type system cannot check them, so correctness rests on the surrounding code.

## The Linux and fallback native module
Lines: 819-948
The same function names are defined again under cfg not macos, so callers use native::cpu_percent and get the right one for the platform. On unix, process_owner reads the owner of /proc/pid. The windows and other-platform versions of processes call the windows module or answer unsupported. The unix version reads /proc/stat for the boot time, loops over numeric entries of /proc, and for each builds a Process from stat, cmdline, the exe link and the owner. A process that ended since the listing has no file and is skipped.

cpu_percent, memory and uptime_seconds read the proc files and use the procfs parsers, turning a failed parse into a typed io error. mounts, interfaces, connected and filesystem_of read /proc/mounts and /sys/class/net, with flag bits for up and running.

## POSIX calls
Lines: 950-1162
The posix module is split by cfg: the unix version calls libc, and the other version answers unsupported for everything. initial_buffer sizes buffers from sysconf and clamps them. username and group_of use the reentrant lookups getpwuid_r and getgrnam_r in a loop that doubles the buffer on ERANGE until a cap, a standard way to handle variable-size results. group_of also walks the NULL-terminated member array with pointer arithmetic. load_avg uses getloadavg, and on Android reads /proc/loadavg through parse_proc_loadavg, which is also compiled for tests. hostname, uname and disk_space use libc calls and return plain values.

## Answering sys ops
Lines: 1164-1233
answer first checks the grants. If the op belongs to a sys kind, sys_allows must hold, else a denied error names the missing grant. Desktop operations are checked the same way. It then matches the op onto a function: the clock, identity calls, cpu, memory, processes, uptime, load, hostname, uname, disk, mounts, network, power state and the desktop actions. Anything else returns None. The functions beyond the file are in the info, power and desktop child modules, which are declared at the bottom and glob imported with use. The dispatcher in mod.rs calls answer for the Sys family, and process.rs calls process_is_own and terminate from here for signalling.
