## What this file is for
Lines: 1-5
This file adds the path effects to the fs family: copy, rename, remove, link and symlink. These operations act on names in the file system, not on file contents. It is a child of the ops module with use super::*, and contains one impl<'a> Cx<'a> block. Each method pairs the right grant mode with each path it touches, using path, locate, write_target, missing and require from the parent.

## Copy, rename and remove
Lines: 6-34
copy locates the source for Read, following links, and uses write_target for the destination, which checks the Write grant and, when the destination does not exist, the Create grant. It then calls fs::copy and answers an empty object.

rename locates the source for Remove without following the last link, because a rename takes the name away from the source, and locates the destination for Create. If the destination already exists, it also requires the Remove grant for it, since the rename would replace it. This is the grant model at work: each effect is named in terms of what it does to each path.

remove takes the Remove grant and refuses a directory, pointing to os/rmdir, so the two operations cannot be confused. It uses symlink_metadata so a symlink itself is removed and not its target.

## Links
Lines: 36-62
link makes a hard link. It needs Write on the target and Create on the new path. symlink reads the target as plain text, since a symlink may point anywhere, but locates the new path for Create. The creation is cfg split: on unix it calls std::os::unix::fs::symlink, on Windows it first works out the real target relative to the link's parent and chooses symlink_dir or symlink_file depending on whether the target is a directory. The result of a Windows branch is held in a made variable and mapped to a typed error, since both branches return an io Result. Because later operations resolve symlinks and check the grant against the real path, a link that points outside the grant gives no access through it. The ops module dispatches Copy, Rename, Remove, Link and Symlink to these methods.
