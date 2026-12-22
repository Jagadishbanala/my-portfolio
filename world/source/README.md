# Source of the 3D world

You don't need this folder to show the site. It is only here so the world can be changed later. Leave it out when you upload the site.

## Change words without building

Open `../content.js` for the words on the project, skill and career signs, and `../index.html` for the words on the cards. Save and reload the page.

## Change the program, models or 3D letters

You need Node.js. In this folder:

1. `npm install` (once)
2. `npm run signs` if you changed the 3D letters or signs in `signs/signs.mjs`
3. `npm run build`

## What is what

- `Game/`: the program, adapted from Folio 2025 by Bruno Simon
- `files/`: models and pictures, from Folio 2025 except the project pictures, skill pictures and changed signs
- `signs/`: makes the letters, signs and boards

Folio 2025 is shared under the MIT licence. Keep `LICENSE-folio-2025.md` with the site.
