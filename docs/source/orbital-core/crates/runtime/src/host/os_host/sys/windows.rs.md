## What this file is for
Lines: 1-31
This child module of sys.rs is compiled only on Windows, through the cfg windows line on its mod declaration in the parent. It supplies the process table, a check that a process belongs to the asker, and the ending of a process. Everything calls the Win32 API through the windows_sys crate, whose functions are raw unsafe bindings, so most lines here are unsafe blocks around calls the compiler cannot check.

Owned is a tuple struct wrapping a HANDLE, and its Drop implementation calls CloseHandle. This is RAII: the handle is closed when the value leaves scope, on every return path, so no function needs manual cleanup. open calls OpenProcess and returns an Option of Owned, with a null handle as None, using bool::then.

```mermaid
flowchart LR
A[open] --> B[Owned handle]
B --> C[token_user]
B --> D[image_path]
B --> E[arguments]
```

## Reading a process
Lines: 33-112
token_user opens the process token and asks GetTokenInformation twice: once for the needed size and once to fill a buffer. The buffer is a Vec of u64, sized with div_ceil by eight, so it is aligned for the TOKEN_USER struct that sid_of then casts to; that is why a plain byte vector would not do. sid_text converts a SID into its string form with ConvertSidToStringSidW, counts the wide characters up to the NUL, builds a String with from_utf16_lossy and frees the buffer with LocalFree. ticks combines the two halves of a FILETIME. image_path asks for the full image name in a 32768 element wide buffer.

arguments asks NtQueryInformationProcess for the command line the same two-step way, reads it as a UNICODE_STRING, adds a terminating zero and splits it with CommandLineToArgvW, as the C runtime does. Every failure returns an empty vector, since the host may refuse.

## The process table, ownership and termination
Lines: 114-180
processes takes a ToolHelp snapshot of all processes and walks it with Process32FirstW and Process32NextW. For each entry it builds a Process row from the listing alone, with unknown fields None. It then tries to open the process with limited query access. A process the host will not open, such as a system process, keeps only its listing. When opened, it fills in the command, the arguments, the owner's SID text, whether the owner equals the asker's by EqualSid, the start time and the cpu time from GetProcessTimes converted by the parent's filetime helpers, and the working set size as rss.

process_is_own opens the process, reads both tokens and compares SIDs, answering None when no such process can be opened. terminate opens a process with terminate access and calls TerminateProcess with exit code 1, since Windows has no signals. These three are visible as pub(in super::super), meaning they can be used from os_host, and sys.rs and process.rs call them there.
