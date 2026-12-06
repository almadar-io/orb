## What this file is for
Lines: 1-3
This is the module file for the game templates folder. A doc comment names it, and one line, pub mod game_shell, makes the game_shell module public so other parts of the crate can reach GameShellRenderer.

A mod declaration tells the compiler to load the file with that name next to this one. The pub keyword makes it visible outside the folder. Templates here are whole-screen frames, and the only one is the game shell. The generated registry for game patterns refers to renderers by their module path through this file.

```mermaid
flowchart LR
A[templates] --> B[game_shell]
```
