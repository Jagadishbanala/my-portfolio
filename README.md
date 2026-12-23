# Portfolio website of Banala A Jagadish

Open `index.html` in a browser. Nothing needs to be installed.

## Where things are

| To change | Open |
| --- | --- |
| Any text on the page | `index.html` (each section starts with a comment that names it) |
| Colours, sizes and spacing | `css/style.css` |
| Project pictures | `assets/work/` |
| The case study video | `assets/case/` (`enda-wide.mp4` for computers, `enda-tall.mp4` for phones) |
| The resume people download | `assets/Jagadish_Banala_UI_UX_Designer_Resume.pdf` |
| Text in the 3D world | `world/content.js` |
| The 3D world itself | `world/source/README.md` explains how to rebuild it |

## Common changes

**A new resume.** Replace the PDF in `assets/` and keep the same file name.

**A new job.** In the Experience section, copy one `<li class="job">` block. `--from` and `--to` count months since March 2023, so January 2025 is 22. For a job you still have, write `--to:var(--now)`. When a job ends, replace `var(--now)` with its last month.

**A new project in the full list.** Copy one `<li>` in the "All projects" part and change the number of projects in that group's heading.

**A new skill or tool.** Add an `<li>` in the Skills and tools section. The keys rearrange themselves.

The number of projects also appears in Career highlights and in `world/content.js`.

## Putting it online

Upload the folder to any website host. Leave these out, because visitors don't need them:

- `world/source/`
- `Jagadish_Banala_UI_UX_Designer_Resume.pdf` in the main folder (the site uses the copy in `assets/`)

The 3D world is built on [folio-2025](https://github.com/brunosimon/folio-2025) by Bruno Simon (MIT licence). Keep `world/LICENSE-folio-2025.md` and the credit in the world.
