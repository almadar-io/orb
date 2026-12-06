## What this file is for
Lines: 1-12
This module holds the Win32 calls that the Windows file host needs and the standard library does not expose: a path's change time and the number of unread bytes in a pipe. It is compiled only on Windows, through a cfg(windows) mod declaration in its parent, and it uses the windows_sys crate for the raw bindings. Both functions are pub(super), so only the ops module can call them. The imports include OpenOptionsExt and AsRawHandle from std for the Windows specific extension methods and the raw handle type.

## change_time
Lines: 14-33
change_time opens the path with only the FILE_READ_ATTRIBUTES access right and custom flags: FILE_FLAG_BACKUP_SEMANTICS so directories can be opened, plus FILE_FLAG_OPEN_REPARSE_POINT when the call should look at the link itself and not what it points to. It zeroes a FILE_BASIC_INFO with std::mem::zeroed, justified by a SAFETY comment saying the type is plain data for which zero is valid for every field, then calls GetFileInformationByHandleEx with a pointer cast to the buffer and its size. A zero return becomes the last OS error. The result is the ChangeTime field in FILETIME ticks, and the ops module turns that into Unix milliseconds for stat.

```mermaid
flowchart LR
A[path] --> B[open for attributes]
B --> C[GetFileInformationByHandleEx]
C --> D[ChangeTime ticks]
```

## pipe_available
Lines: 35-46
pipe_available calls PeekNamedPipe with null buffers and a pointer to a u32, which asks how many bytes are waiting without reading any. The SAFETY comment notes that only the count is written and the caller holds the pipe locked. A failure becomes an io error, and a closed write end shows up as BrokenPipe, which the ops module's Windows pipe_read treats as end of file. The Windows pipe_read polls this function in 50 millisecond slices so that os/close can cancel a read blocked on a child pipe, the same job libc::poll does on unix.
