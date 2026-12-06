## What this file is for
Lines: 1-31
This child module of sys.rs holds the system information operations. It begins with use super::*, so it uses the helpers its parent imported: object, num, text, arg_str, percent_of, read_small, the native and posix modules, and procfs. Every function is pub(super), and sys.rs imports them all with a glob and calls them from its answer match. Each returns a Value object whose field names match what the operator table declares.

The first functions are thin. clock_monotonic answers the nanosecond count from a shared time utility in orbital_core_base. uid and gid wrap posix calls. username and group_of call posix functions and build objects, with group members mapped through text and collected into a Value::Array. The question mark operator on a Result passes any OsError straight up.

## CPU, memory and processes
Lines: 32-79
cpu_usage asks native::cpu_percent, so the same function name reads Mach statistics on macOS or /proc/stat on Linux. memory_info gets total and available, computes used with a floor of zero using max, and adds a percent through percent_of. process_list maps each Process from the native module into an object, turning each Option field into a number or a null with map_or. Null for an unreadable field says the host refused it, instead of a made-up zero. uptime, load_avg and hostname read single values, and load_avg destructures a fixed array of three numbers.

## System identity, disks and network
Lines: 81-145
uname destructures an array of five strings into the five fields. disk_usage reads a path argument, asks posix for total, used and available bytes, and adds the file system name from native. mounts wraps the native list. disk_io and network_stats read /proc/diskstats and /proc/net/dev through the pure procfs parsers, and default_gateway reads /proc/net/route, answering null when there is no default route. network_interfaces maps Iface structs into objects and network_connected answers one boolean.

On hosts without those proc files, read_small turns a missing file into an unsupported error, so these functions answer unsupported on macOS. The functions here are called only from the answer match in sys.rs, after the sys grants are checked.
