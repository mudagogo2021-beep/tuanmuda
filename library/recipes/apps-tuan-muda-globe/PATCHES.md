# Patches in this Tuan Muda edition

Applied on top of github.com/bilawalsidhu/gods-eye-view @ v0.3.0:

1. `build/vite.js` — honor `GEV_BASE` and `GEV_STATIC_WEB`.
2. `src/muda/staticWebFetch.js` — rewrite CelesTrak and Launch Library 2 `/api` calls to public CORS-open URLs; stub other `/api` routes.
3. `src/muda/editionChrome.js` and `public/muda-edition.css` — Tuan Muda credit bar and Malaysia / Singapore / Southeast Asia jumps.
4. `src/main.js` and `index.html` — install the above; rebrand title/meta for Tuan Muda and @youngsirmuda; keep credit to Bilawal Sidhu.
5. `src/cityPois.js` — add Kuala Lumpur and Singapore presets.
6. `src/layers/submarineCables/bundledSource.js` — do not ship the CC BY-NC-SA TeleGeography dataset in the public web build.
7. Build script omits `public/events/bhote-koshi-2026` (CC BY-NC 4.0).
