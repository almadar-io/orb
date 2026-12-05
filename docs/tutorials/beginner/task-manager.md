<!-- Generated from the Orb site docs (/docs/tutorials/beginner/task-manager) by orb-docs-markdown. Edit the page's .lolo source, not this file. -->

# Build a task manager

Stored rows, a form that adds one, row actions that complete and delete, and a list that reloads after every write.

This tutorial builds a task manager with two traits on one page: a list and a form. The tasks are stored in the browser, so the app needs no server.

<a id="entity"></a>

## 1. A stored entity

```clojure
entity Task [persistent: tasks, browser] {
  id : string!
  title : string!
  done : boolean = false
  instances [
    { id: "T-1", title: "Sketch the states", done: true },
    { id: "T-2", title: "Write the transitions", done: false }
  ]
}
```

`browser` keeps the rows in the viewer's browser. `instances` seeds them the first time the store is created.

<a id="list"></a>

## 2. Loading the list

The list starts in `loading`, fetches on `INIT`, and moves to `ready` when the rows arrive. The fetch reports through two events, which the trait declares in `emits`:

```clojure
state loading {
  INIT -> loading
    (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
    (render-ui main { type: skeleton, variant: list, rows: 3 })
  TasksLoaded -> ready
    (render-ui main { type: data-list, entity: ?data, fields: [{ name: "title", label: "Task", variant: h3 }] })
  TasksFailed -> ready
    (render-ui main { type: alert, variant: error, message: ?error })
}
```

<a id="actions"></a>

## 3. Row actions

`itemActions` put buttons on each row. A row action sends its event with `{ id, row }`, and `when` decides per row whether the button shows:

```clojure
itemActions: [
  { label: "Complete", event: COMPLETE, variant: ghost, when: (fn row (not (object/get @row done false))) },
  { label: "Delete", event: DELETE, variant: danger }
]
```

```clojure
COMPLETE -> loading
  (persist update Task (object/merge ?row { done: true }))
  (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
DELETE -> loading
  (persist delete Task ?id)
  (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
```

<a id="form"></a>

## 4. The form

A second trait shows a `form-section`. Submitting sends `SAVE` with the form's values as `?data`; the trait stores the row and emits `TASK_ADDED`:

```clojure
SAVE -> editing
  (persist create Task ?data)
  (emit TASK_ADDED)
```

The list listens and reloads:

```clojure
listens {
  TaskForm.TASK_ADDED -> RELOAD
}
```

<a id="finished"></a>

## 5. The finished app

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/task-manager)

The program above as state machines, one per trait: each box is a state, each arrow an event that moves it, and the icons on an arrow are the effects that event runs. A ◇ on an arrow is a guard; hover it to read the check. [How to read AVL](../../reference/avl.md)

`std-orb-docex-tasks.lolo`

```clojure
app std-orb-docex-tasks [
  version: "1.0.0",
  description: "std-orb-docex-tasks — a task manager: stored tasks, a form that adds one, row actions that complete or delete, and a list that reloads after every write."
]
orbital TasksOrbital {
  entity Task [persistent: docex_tasks, browser] {
    id : string!
    title : string!
    done : boolean = false
    instances [
      { id: "T-1", title: "Sketch the states", done: true },
      { id: "T-2", title: "Write the transitions", done: false },
      { id: "T-3", title: "Run orb validate", done: false }
    ]
  }

  trait TaskList -> Task [client] {
    initial: loading

    state loading {
      INIT -> loading
        (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
        (render-ui main { type: skeleton, variant: list, rows: 3 })
      TasksLoaded -> ready
        (emit MOVED { event: "TasksLoaded" })
        (render-ui main { type: data-list, entity: ?data, fields: [{ name: "title", label: "Task", variant: h3 }, { name: "done", label: "Done", variant: badge, labels: { "true": "Done", "false": "Open" } }], itemActions: [{ label: "Complete", event: COMPLETE, variant: ghost, when: (fn row (not (object/get @row done false))) }, { label: "Delete", event: DELETE, variant: danger }], emptyTitle: "Nothing to do", emptyDescription: "Add a task with the form.", emptyIcon: "check-circle" })
      TasksFailed -> ready
        (emit MOVED { event: "TasksFailed" })
        (render-ui main { type: alert, variant: error, message: ?error })
    }

    state ready {
      COMPLETE -> loading
        (emit MOVED { event: "COMPLETE" })
        (persist update Task (object/merge ?row { done: true }))
        (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
      DELETE -> loading
        (emit MOVED { event: "DELETE" })
        (persist delete Task ?id)
        (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
      RELOAD -> loading
        (emit MOVED { event: "RELOAD" })
        (fetch Task { emit: { success: TasksLoaded, failure: TasksFailed } })
    }

    emits {
      TasksLoaded {
        data : [Task]!
      }
      TasksFailed {
        error : string
      }
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }

    listens {
      TaskForm.TASK_ADDED -> RELOAD
      COMPLETE {
        id : Task.id!
        row : Task!
      }
      DELETE {
        id : Task.id!
      }
    }
  }

  trait TaskForm -> Task [client] {
    initial: editing

    state editing {
      INIT -> editing
        (render-ui main { type: form-section, fields: ["title"], submitEvent: SAVE, mode: create, entity: {} })
      SAVE -> editing
        (emit MOVED { event: "SAVE" })
        (persist create Task ?data)
        (emit TASK_ADDED)
        (render-ui main { type: form-section, fields: ["title"], submitEvent: SAVE, mode: create, entity: {} })
    }

    emits {
      TASK_ADDED
        @description "A task was stored."
      MOVED -> external {
        event : string!
      }
        @description "Each move names the event it took, so the diagram beside the demo can follow it."
    }

    listens {
      SAVE {
        data : @entity!
      }
    }
  }

  trait TasksStage -> Task [client] {
    initial: idle

    state idle {
      INIT -> idle
        (render-ui main { type: stack, direction: vertical, gap: lg, children: [@trait.TaskList, @trait.TaskForm] })
    }
  }

  page "/tasks" -> TasksStage
}
```

What happens when **COMPLETE** fires:

▶ This example runs live on the site: [try it there](https://orb.almadar.io/docs/tutorials/beginner/task-manager)

How the traits talk to each other, in order:

```mermaid
sequenceDiagram
  actor U as User
  participant TaskForm
  participant TaskList
  U->>TaskForm: SAVE
  TaskForm->>TaskForm: persist create Task
  TaskForm-)TaskList: TASK_ADDED → RELOAD
  TaskList->>TaskList: fetch Task
  TaskList->>TaskList: TasksLoaded → ready
  TaskList->>U: render-ui main
```

Add a task, complete one, delete one. Reload the page: the tasks are still there, because they are stored in your browser.

<a id="next"></a>

## Next

[UI patterns](../../tutorials/intermediate/ui-patterns.md) goes deeper into what a screen can show.

---

← [A complete orbital](../../tutorials/beginner/complete-orbital.md) · [UI patterns](../../tutorials/intermediate/ui-patterns.md) → · [Read this page on the site](https://orb.almadar.io/docs/tutorials/beginner/task-manager)
