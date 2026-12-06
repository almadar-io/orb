## What this file is for
Lines: 1-5
This file adds the metadata operations to the fs family: access, chown and utimes. It is a child of the ops module and starts with use super::*, so it shares the Cx context, the argument readers, the grant checks and the unsafe helper c_path. Like its siblings it holds one impl<'a> Cx<'a> block whose methods return Result<Value, OsError>.

## access
Lines: 6-71
access locates the path for Read mode, then reads an optional mode argument. A match on the string accepts exists, read, write, exec or execute, or any non empty combination of the letters r, w and x, using a match guard on a binding: letters if the guard holds. An unknown word is an Invalid error naming the allowed forms. The three booleans go to access_at, which has two versions chosen by cfg.

On Windows access_at checks that the path exists and that write fails on a read only file, as libuv does, and does not consult ACLs, so read and exec answer like exists. On unix it builds the flags F_OK plus R_OK, W_OK and X_OK, turns the path into a CString with c_path, and calls libc::access inside an unsafe block. A SAFETY comment says why this is sound: the CString is NUL terminated and outlives the call. A return of zero is ok true; not found and permission denied are ok false; any other error is a real failure. The answer is an object with ok, and the call never fails just because a file is not accessible.

## chown and utimes
Lines: 73-118
chown locates the path for the Meta grant mode, which is separate from Write, so changing owners needs its own grant. A local closure named id reads a uid or gid argument and returns u32::MAX for minus one, meaning leave unchanged, or a valid id, using try_from and filter. The closure's explicit return type lets it use the question mark. chown_at on Windows returns Unsupported because Windows has no owner ids, and on unix it calls libc::chown in an unsafe block with a SAFETY comment.

utimes also needs the Meta grant. It converts two millisecond arguments into SystemTime with the parent's system_time helper, refusing out of range values, opens a handle with times_handle and calls set_times with a FileTimes builder, chaining set_accessed and set_modified.

## The times handle
Lines: 120-131
times_handle is a small function with two cfg versions. On unix it just opens the file. On Windows setting times needs the FILE_WRITE_ATTRIBUTES right, which a plain read only open does not carry, so it opens with access_mode set to that constant through OpenOptionsExt. The os answerer reaches these methods from Cx::run in the ops module.
