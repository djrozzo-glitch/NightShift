# AGENTS.md — NightShift / Codex working instructions

You are working in the **NightShift** GitHub repository (`djrozzo-glitch/NightShift`), deployed at **https://playmyclub.online/**. Read **`docs/CODEX_HANDOFF.md`** before making changes. It contains verified architecture, product intent, current behavior, risks, deployment paths, and developer workflow.

## Priorities
1. Keep the public game playable on desktop and iPhone Safari.
2. Keep the release edition visually polished, fast, and easy to share.
3. Preserve the original NightShift Lite at `/full/`, the local MP3 session at `/`, and The Promise EP at `/ep/`.
4. Prefer making changes, running relevant checks, and committing them to GitHub yourself. The user prefers execution rather than a list of manual instructions. If credentials or permissions prevent this, say exactly what was blocked.
5. Explain what you changed, what you tested, what you could not test, and link to the commit.

## Routes and entry points
- **`/index.html`** is the local MP3 home. Its `<base href="/ep/">` makes its `./game.js` resolve to **`/ep/game.js`** and `../assets/...` resolve to **`/assets/...`**. Preserve this or deliberately replace it with correct absolute paths.
- **`/ep/index.html`** is the public The Promise EP edition.
- **`/ep/game.js`** shares the 3D scene and party lifecycle between the local MP3 and EP modes.
- **`/full/index.html`** is the original DJ-catalogue experience. Its `<base href="/">` makes `js/nightshift-lite.js` and `assets/...` load from repository root.
- **`/js/nightshift-lite.js`** powers `/full/`; it uses SoundCloud and a public Google Sheet.
- **`/nightshift-lite.html`** and other root files are legacy. Do not repoint them without a specific request.
- **`/CNAME`** is `playmyclub.online`; do not change DNS/site configuration casually.

## EP edition: must-preserve behavior
- English-only UI. Artist **rozzo**, label **Minar Records**; cover says **ROZZO PRESENTS**, **THE PROMISE EP**, **OUT NOW ON MINAR RECORDS**.
- Club name **THE PROMISE EP** is fixed, including in-world sign textures. No name editing in EP.
- Tracks: **The Promise**, **Fading Away**, **Muralla**, in that order. MP3s already exist under `godot/audio/rozzo (deep tech)/`; do not duplicate them.
- HTML Audio plays local repository MP3s, not SoundCloud in the EP edition.
- START PARTY begins the active track; PAUSE/RESUME affect music and simulation; NEXT TRACK changes the audio while keeping guests/party alive.
- At natural track end: advance to next track, then finish the party after Muralla. Manual NEXT TRACK wraps Muralla → The Promise.
- A single Beatport purchase CTA belongs **below END PARTY**. Beatport release URL: https://www.beatport.com/release/the-promise-ep/7629037
- The track selector displays artist and track name without price. The separate track price field displays €2.39. Do not put purchase CTA back on intro screen.
- Do not expose debugging/status clutter, redundant CTAs, or lighting/fog settings without a user request. The hidden lighting/fog DOM element is still required by JS.
- Preserve mobile responsiveness and simple entrance CTA **ENTER THE CLUB**.

## Working method
- Before editing, inspect current `main` to avoid overwriting newer user changes.
- Make the smallest safe change. Keep route asset references intact.
- Edit `ep/index.html` for EP presentation and `index.html` for the local MP3 session. Preserve the root base URL.
- When editing shared gameplay, test both `/` and `/ep/`. The root uses `ep/beat-analysis.js` for local tempo and beat phase estimation.
- Check browser console, network requests (404 assets and MP3s), audio controls, HTML element IDs, and mobile layouts.
- Validate JS syntax (e.g. `node --check ep/game.js`), and perform in-browser smoke tests if available. Static checks do not prove audio/autoplay works on Safari.
- Avoid destructive changes, moving/deleting heavy GLB/MP3 assets, or resetting user configuration without confirmation.
- Do not claim features were tested in a browser if only static source checks were done.

See `docs/CODEX_HANDOFF.md` for context and further test scenarios.
