# A Little Love Story — Interactive Portrait + Scrapbook

A desktop-first romantic experience built from the supplied Living ASCII Portrait project and portrait photo.

## Experience
1. A dark cinematic opening. Her photograph assembles from thousands of colored particles.
2. Move the cursor through the portrait to push particles away; they spring back into place.
3. Open the scrapbook and turn through five designed spreads using the arrows, keyboard, or page dots.
4. Open the final envelope on the letter page.

## Run locally
- Extract this folder.
- Open it in VS Code.
- Use the Live Server extension and open `index.html`.
- No npm install or build step is required.

## Customize
- Replace `assets/her-portrait.jpg` with another portrait (keep the same filename).
- Edit the scrapbook wording and page layouts in `index.html`.
- Adjust colors, paper textures, and layout in `styles.css`.
- Adjust particle density, reveal timing, and mouse force in `app.js`.

## Original project
The supplied original implementation files are preserved in `legacy/` for reference. The new main experience uses a dedicated Canvas particle renderer and scrapbook UI.

## Notes
The scrapbook currently uses the single supplied portrait in several framed treatments. Add more personal photos later by replacing the repeated image references in `index.html`. The experience is designed primarily for desktop/laptop screens.
