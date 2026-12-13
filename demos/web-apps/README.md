# Orb Web Apps

![The six web apps one after another: tasks, CRM, notes, booking, shop and help desk.](preview.gif)

Six everyday web apps in one program: a task board, a CRM, notes, bookings, a coffee-gear shop and a help desk. Each one opens with sample rows. Add a card, a contact, a note, an appointment, a product or a ticket, delete one, search, and switch apps from the sidebar. Everything you change stays in your own browser, so a reload keeps it.

The apps are one `.lolo` program run by [Orb](https://orb.almadar.io), entirely in the browser.

Try it live at [orb.almadar.io/apps/tasks](https://orb.almadar.io/apps/tasks).

## What it shows about Orb

- **Apps are composed, not coded.** Each app ([`web-apps.lolo`](lolo/app/organisms/web-apps.lolo)) is one orbital that composes Orb's standard behaviors (a board, a browse list, a calendar agenda, a gallery, a modal form, a delete confirmation, an app layout) and wires their events. The task app's board is `std-board`; the shop's catalog is `std-browse`; the help desk's form is `std-modal`.
- **Where the data lives is one word.** Every entity is declared `[persistent: ..., browser]`, and every trait `[client]`. Orb's kernel then runs the whole app in the tab and keeps the rows in the browser's own database. Drop `browser` and the same program stores its rows on a server.
- **Nothing is implicit.** Each entity states who may read, create, change and delete its rows. Here that is anyone, in their own browser, and each policy line says so in words.

These are cut-down copies of Almadar's full apps (TaskFlow, the CRM, Notes, the booking system, the shop and the help desk). The full apps add sign-in, teams, an AI assistant, notifications and reminders, which need a server; the copies here leave those out.

## Run it

You need [Node 22](https://nodejs.org).

```bash
git clone https://github.com/almadar-io/orb.git
cd orb/demos/web-apps
npm install
npm run build
npm run preview
```

`npm run build` compiles the program into a static site in `dist/`, and `npm run preview` serves it; it opens on the task board. There is no server, no account and no database to set up.

To change it, edit the `.lolo` file and run:

```bash
npm run validate   # orb validate, 0 errors and 0 warnings
npm run dev        # orb serve: the program live, reloaded as you save
npm run build      # a fresh static build in dist/
```

## What's in this folder

- [`lolo/app/organisms/web-apps.lolo`](lolo/app/organisms/web-apps.lolo): the six apps, one orbital each.
- It is a copy of the Almadar behavior `orb-demo-web-apps`, refreshed with `npm run sync` inside the Almadar monorepo (it runs the monorepo's `scripts/sync-public-repo.mjs` with the `orb.sync` list in `package.json`). Everything it composes comes from `@almadar/std`, Orb's public standard library.

## License

[FSL-1.1-ALv2](LICENSE).
