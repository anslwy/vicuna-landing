# Vicuna landing page

A static, single-page marketing site for [Vicuna](https://github.com/anslwy/vicuna) — the local-first desktop app and headless server for multi-harness coding agents.

Plain HTML, CSS, and a small amount of vanilla JavaScript. **No build step, no framework, no CDN dependencies** (Google Fonts is the only optional external request; the page falls back to system fonts if it is unavailable).

## Preview locally

From this folder:

```sh
python3 -m http.server 8787
```

Then open <http://127.0.0.1:8787>.

## Deploy

The folder is the site. Upload it as-is to any static host:

- **Vercel:** import the folder/repo and choose "Other" — no framework, no build command, output directory `.`.
- **Netlify:** drag the folder into the dashboard, or set publish directory to `.` and leave the build command empty.
- **GitHub Pages:** push the folder to a repo and serve the branch root. No Jekyll processing is required.
- **Any web server:** copy `index.html`, `styles.css`, `script.js`, and `assets/` to the web root.

No environment variables, server functions, or redirects are needed.

## Structure

```
vicuna-landing/
├── index.html          # all page content and sections
├── styles.css          # design system, layout, light/dark themes, responsive rules
├── script.js           # copy buttons, install tabs, scroll spy, footer year
├── assets/             # screenshots and app icon
│   ├── logo.png
│   ├── favicon-32.png
│   ├── hero.jpg
│   ├── work-git-diff.jpg
│   ├── lead-orchestration.jpg
│   ├── skills-mcp.jpg
│   ├── telegram-bridge.jpg
│   ├── code-editor.jpg
│   ├── live-browser.jpg
│   ├── plugins-explore.jpg
│   └── settings-themes.jpg
├── qa/                 # desktop, mobile, dark-mode, and section screenshots
└── README.md
```

## Design notes

- Warm off-white canvas with an orange accent taken from the Vicuna app icon.
- Sticky nav with version pill, anchor links, and a GitHub star button.
- Hero with a copyable terminal block, a macOS &amp; Linux / Windows segmented toggle, two CTAs, supported-harness chips, and a browser-chrome frame around the app screenshot.
- Eight feature cards, one per product screenshot.
- CSS-drawn architecture diagram: desktop app ↔ private Tailscale mesh ↔ server running harnesses, with Telegram/Discord bridges.
- Install tabs for macOS, Windows, Linux, and the headless CLI, using the same near-black command block as the hero. All download buttons point at `https://github.com/anslwy/vicuna/releases/latest`.
- Light and dark palettes selected automatically with `prefers-color-scheme`; no theme toggle or flash of the wrong theme.
- Responsive down to 390 px wide; motion is reduced when `prefers-reduced-motion` is set.

## Source material

Screenshots and the icon are copied from the Vicuna repository at `docs/assets/*.jpg` and `src-tauri/icons/128x128@2x.png`. The Vicuna repository itself is not modified by this site.

## Checks performed

- Served with `python3 -m http.server 8787` and crawled all 13 local `src`/`href` targets: every one returned HTTP 200.
- Checked all 10 external links (GitHub repo, releases, issues, license, raw installers, Google Fonts CSS): every one returned HTTP 200.
- Parsed `index.html` with a strict tag-balance checker: no mismatched or unclosed tags, no duplicate IDs, no missing `alt` text or image dimensions, no missing anchor targets.
- Loaded the page in Chromium at 1280×900 and 390×844: all 11 images loaded, no horizontal overflow, no console errors, and no failed requests.
- Exercised all four install tabs and both hero platform states; clipboard copy matched the displayed command in each state (prompt character excluded).
- Verified `prefers-color-scheme: dark` switches the page to the warm dark palette.

Screenshots in `qa/`:

- `desktop-1280x900.png` — required desktop view
- `mobile-390x844.png` — required phone view
- `desktop-windows-1280x900.png` — hero toggle in the Windows state
- `desktop-dark-1280x900.png` — dark-mode check
- `mobile-features-390x844.png`, `mobile-how-390x844.png`, `mobile-install-390x844.png` — section checks

Vicuna is Apache-2.0. This landing page is part of the same project.
