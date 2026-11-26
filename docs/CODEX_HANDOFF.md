# NightShift — Project handoff for Codex
_Last source review: 26 November 2026. Project-specific history is from collaboration; implementation details and route mapping were checked against GitHub `main`._

## 1. Product and goal
**NightShift** is a browser-based 3D nightclub-management / interactive music-promotion game. The player runs a club, selects music, opens a party and watches guests enter, walk, dance, chat, drink or sit, while lighting and fog respond to the party lifecycle. The release edition at `/ep/` is a custom promotional edition for **rozzo — The Promise EP**, released on **Minar Records**. The intended audience is people following the release from social/Instagram and users on desktop or mobile (especially iPhone Safari).

Maintain a polished, compact, English-only EP interface; important brand copy:
- “ROZZO PRESENTS”
- “THE PROMISE EP”
- “OUT NOW ON MINAR RECORDS”
- “ENTER THE CLUB”
- “BUY THE EP ON BEATPORT”

The owner prioritizes visual quality, mobile ergonomics, and doing the actual code/commits rather than receiving instructions to do them manually.

## 2. Canonical repository and publication
Repository: https://github.com/djrozzo-glitch/NightShift
Default branch: `main`
Custom domain: `playmyclub.online` from root `CNAME`.
Public routes:
| URL | Checked source | Purpose |
| --- | --- | --- |
| https://playmyclub.online/ | `index.html` | Local MP3 session; base href `/ep/`, JS `/ep/game.js` |
| https://playmyclub.online/ep/ | `ep/index.html` | The Promise EP release edition |
| https://playmyclub.online/full/ | `full/index.html` | Original browser NightShift Lite and DJ catalogue, powered by `/js/nightshift-lite.js` |

**Naming caution:** “full” in the site path means the pre-release original browser NightShift Lite, not necessarily the complete Godot game. The repository also contains Godot source/assets from larger NightShift development.

The project is static HTML + ES modules + Three.js from an import map (Three.js 0.160.1 via jsDelivr). No npm build or test suite was found among the inspected entry points. Avoid assuming a build pipeline exists. Deployment currently follows files in GitHub; verify the hosting/deployment setup before changing it.

## 3. File map
- `index.html`: Local MP3 session at root. **Important:** includes `<base href="/ep/">` so it uses `ep/game.js` and resolves the EP relative media paths.
- `ep/index.html`: EP landing page at `/ep/`. **Important:** has no `<base>` tag.
- `ep/game.js`: Shared Three.js scene, AI/animations, audio and game lifecycle for root and EP.
- `ep/beat-analysis.js`: estimates a steady tempo and beat offset from a locally selected MP3 for the home session.
- `full/index.html`: original Lite landing page; includes `<base href="/">` for root scripts and media.
- `js/nightshift-lite.js`: original Lite game logic, catalogue/Google Sheet, SoundCloud widget.
- `nightshift-lite.html`: older standalone copy of original browser landing page.
- `js/music.js`: other/legacy music implementation, not the EP player.
- `assets/models/`: optimized 3D venue GLBs, some fallback through `godot/assets/models/`.
- `assets/characters/`: DJ and guest GLBs/animations. Some files are large (multiple MB).
- `assets/artwork/`: site imagery, hero background and favicon.
- `godot/`: Godot project/assets and audio.
- `CNAME`: custom domain.
- `AGENTS.md`: Codex-specific behavior/routing rules.
- `docs/CODEX_HANDOFF.md`: this handoff.

**Do not clone/copy GB-scale media into separate editions.** Reuse the repository’s existing files. When editing route paths, check the browser's resolved URL, not merely the text of the `src` attribute.

## 4. Local MP3 and The Promise EP

The root session accepts one local MP3 up to 25 MB. It plays from a browser object URL. The analyzer decodes at a reduced sample rate and estimates a steady tempo and beat offset from the first two minutes. If the estimate is unclear, enter a tempo manually. Light and dance timing follow the playback position. The file stays on the user's device.

### The Promise EP edition
Three tracks appear in this order:
1. `rozzo — the promise` → `godot/audio/rozzo (deep tech)/rozzo - The Promise [Minar Records].mp3`
2. `rozzo — fading away` → `godot/audio/rozzo (deep tech)/rozzo - Fading Away [Minar Records].mp3`
3. `rozzo — muralla` → `godot/audio/rozzo (deep tech)/rozzo - Muralla [Minar Records].mp3`

These files are already committed in GitHub. User has explicitly confirmed permission to use full tracks in the game.

Beatport release: https://www.beatport.com/release/the-promise-ep/7629037
Each track’s separate listed price: **€2.39** (displayed as a label/price, NOT a purchase inside the game). Track selector options must **not** show prices. The purchase CTA “BUY THE EP ON BEATPORT ↗” is positioned **after END PARTY**, and the intro has **only ENTER THE CLUB** as its action.

The club is always named **THE PROMISE EP** in EP, including the 3D signs. No editable club-name input.
Hidden UI scaffolding:
- `#bookingGuests` remains present for game logic though guest capacity is visually suppressed.
- `#fxQuality` remains hidden but JS reads it. Don't remove elements that JS expects.
- `#trackLink` is hidden; public Beatport CTA is the visible link.
- `#stageStatus`, `#musicStatus` report short, English-only states. Avoid duplicative messages.

Buttons/controls:
- **ENTER THE CLUB** dismisses the splash and triggers/continues guest preload.
- **START PARTY** plays the selected local MP3, starts guests/party/lighting.
- **PAUSE/RESUME** pauses/resumes the music and simulation.
- **NEXT TRACK →** changes to the next MP3 without clearing guests or resetting lighting/time. Manual click from Muralla wraps to The Promise.
- **END PARTY** triggers the guest exit, then resets to the ready state.
- A volume range controls HTMLAudioElement volume.
- Lighting/fog quality exists internally but its selector is visually hidden in the EP.

Natural audio `ended` behavior: The Promise → Fading Away → Muralla → party end. An automatic transition is expected; test it carefully, especially when paused or the browser blocks `play()`.

Important JS symbols in `ep/game.js` (locations may shift with edits):
`clubName`, `updateClubName`, `artists`, `currentArtist`, `renderLineup`, `releaseAudio`, `scWidget` (an adapter name inherited from former SoundCloud code), `syncTrack`, `advanceTrack`, `getGuestCapacity`, `refreshBooking`, `togglePause`, `endParty`, `completeParty`, `startGuestPreload`.

### Audio architecture
The EP version uses `new Audio()`, loading URLs for committed MP3s. `scWidget` is an adapter object exposing `play/pause/setVolume/getPaused/load`; despite its name it **does not use SoundCloud**. Do not replace it with a SoundCloud embed. Browser playback requires a user gesture and mobile Safari may have stricter transition/resume behavior; test manual NEXT, automatic track end, pause/resume and first START with sound enabled.

## 5. Original `/full/` (formerly root)
The original Lite uses a selectable DJ lineup and a public Google Sheet for catalogue metadata, including booking fees, SoundCloud URLs and guest caps. SoundCloud widget handles music playback and its end events. It has editable club name and additional controls.

Original files: `full/index.html` + `js/nightshift-lite.js`.
The original code has a fallback DJ list and cached-sheet handling; avoid changing artist IDs, fee logic, SoundCloud integration, or Google Sheet URLs inadvertently when editing the EP edition.

Original default sheet (as inspected in source):
`https://docs.google.com/spreadsheets/d/1vfeH9qxnX1HcEv_BhwrJGI2qjWHQyDVENAFAzgDaqQ8/edit?usp=sharing`

The original full browser version contains Russian-language interface strings. EP must remain English. There is no request to translate or redesign the legacy version.

## 6. 3D scene, guests and performance
The game uses Three.js WebGLRenderer, OrbitControls, GLTFLoader, MeshoptDecoder, SkeletonUtils `clone` and animation mixers.
- Venue consists of floor tiles, walls, bar, sofa, lights, DJ equipment and decorations. Preferred optimized `assets/models/*_opt.glb` paths may fall back to Godot assets.
- Guest variants have walking, dancing, idle/chatting, drinking and sitting animation assets under `assets/characters`.
- Character assets preload progressively. Walking/dancing first; other states later. Avoid overwhelming mobile by fetching all optional assets simultaneously.
- Guests route to reserved positions; avoid two avatars occupying the same reserved dance/activity tile.
- Guest maximum in current browser EP code: 40. EP sets capacity to 40 for all tracks; the number is not shown as a prominent sidebar stat.
- Light/fog, haze sprites, dance-floor effects and DJ animation react to active party state.
- Pause freezes simulated movement and music; guests may use idle animation during pause.
- On end, guests walk out and animation assets may be released.

Preserve responsiveness and mobile touch interaction. The splash is visually prominent and the lower panel is long on iPhones: keep UI compact, readable and easy to tap.

## 7. Decisions already made
- Keep the original edition: /full/; public / is the local MP3 session; /ep/ is the EP URL.
- Release /ep game does not offer editable DJ booking and uses three rozzo tracks instead.
- No separate repo or duplication of large media; all routes share common assets.
- Artist **rozzo** leads the promo, but label **Minar Records** is visibly credited.
- Fixed EP club name. Do not persist unrelated original `nightshift-lite-club` name to the EP.
- Beatport purchase CTA moved under END PARTY; removed from splash. Track price removed from dropdown; separate €2.39 price still exists.
- NEXT TRACK live in party; looping manually across last→first; natural end of last ends the set.
- User wants actual commits and practical, high-quality polish. Avoid unsolicited complex redesigns.

## 8. QA checklist for every game change
1. Inspect latest GitHub `main`; confirm `AGENTS.md` and this handoff remain valid.
2. Run JS syntax check on affected files, such as `node --check ep/game.js`. For ES modules in environments without a build, check parse errors in browser too.
3. Open and inspect the three public routes on desktop and a mobile viewport (if browser tools available).
4. Confirm `/` plays a selected local MP3, detects BPM, accepts a manual adjustment, and pulses in time. Confirm `/ep/` plays the three release tracks. Check `<base href="/ep/">` on root.
5. Confirm `/full/` still loads original SoundCloud player/catalogue via root-relative base.
6. Inspect Network for 404s of GLB, images, MP3 and JS.
7. Test EP: intro, start, pause/resume, next during playback, next while paused, natural end of each track, end party, restarting party.
8. Verify 3D sign says THE PROMISE EP and no editable club input exists.
9. Verify all **visible EP UI is English**, Minar Records is credited, selector excludes prices, purchase link is below END PARTY and correct.
10. On real iPhone Safari, check user-gesture audio permissions and orientation/scroll/touch behavior.
11. Avoid high-performance assumptions: test entry while 3D characters are still downloading, responsive controls and long sessions.
12. Commit changed files and report SHA + test scope honestly.

## 9. Potential pitfalls / known unverified areas
- The local MP3 and EP pages have separate HTML and share the scene module. Test both after editing it.
- Large media in repository may affect download on cellular; don't bulk-copy or eagerly preload more assets without measuring.
- Previous changes were source-level checked but a complete real-device Safari smoke test was not performed in the conversation.
- Natural HTML5 audio auto-advance may be affected by browser policies. Verify actual playback, not merely event callbacks.
- A shared media path may appear relative but be resolved through `<base>`. Check actual URLs on all routes.
- Game is frontend-only. There is no verified backend for the EP game, and no purchase transaction is processed in-app.
- We have not verified analytics, SEO/share metadata, GitHub Pages deployment details, or whether the current live site reflects all recent commits. Treat those as tests, not established facts.

## 10. Development workflow
Read AGENTS.md and this handoff before editing. Make UI and gameplay improvements in small testable commits, and verify the three public routes.

## 11. Developer/owner preferences
- Communicate with the owner in Russian; EP interface and public-facing copy stay in English.
- Prefer direct edits and GitHub commits instead of asking the owner to copy/paste code.
- Use concise, practical suggestions and avoid unnecessary interrogations.
- Keep major features focused: music promo, club atmosphere, visual polish, mobile usability.
- Never claim browser/device testing that was not actually performed.

The definitive truth for code behavior is **current source**, not this document; update this handoff when architecture or canonical URLs change.
