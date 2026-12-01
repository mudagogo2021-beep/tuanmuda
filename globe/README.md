# Tuan Muda Globe (static web edition)

Rebuild this page from [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view) v0.3.0.

## Prerequisites

- Node.js 24.14+ or 26.x (24.22.1 or later recommended)
- npm

## Rebuild

```bash
git clone https://github.com/bilawalsidhu/gods-eye-view.git gods-eye-view-muda
cd gods-eye-view-muda
# Re-apply the Tuan Muda edition patches documented in PATCHES.md
# (or keep this checkout that already has them).
npm ci
npm install-scripts approve esbuild vue-demi
GEV_BASE=/tuanmuda/globe/ GEV_STATIC_WEB=1 ./muda-edition/build-web.sh
```

The script writes a static bundle (no secrets) and copies license/attribution files into the output folder. Copy that folder to `tuanmuda/globe/` in the [Tuan Muda](https://github.com/mudagogo2021-beep/tuanmuda) site repo.

Preview locally at the real Pages path:

```bash
mkdir -p /tmp/tm-preview/tuanmuda
cp -a dist-web /tmp/tm-preview/tuanmuda/globe
python3 -m http.server 8765 --directory /tmp/tm-preview
# open http://localhost:8765/tuanmuda/globe/
```


The static edition shows a simplified Tuan Muda interface (places bar, search, working layers, Feeds & APIs, Help) and hides controls that only work with the local Node server. Jump cameras for Kuala Lumpur and Singapore use a city-wide overview, not a close building view.

The Feeds & APIs panel lets you add your own ATC/audio, webcam, traffic-camera, GeoJSON or link feeds, and optionally paste API keys or a proxy URL. Those values stay in the browser's `localStorage` on that device; this recipe never writes API keys into the built files. Cesium ion tokens can unlock World Terrain and 3D buildings directly in the page. Live flights, ships, Mapillary, TomTom traffic and OpenSky still need the local God's Eye View server or an HTTPS tunnel/proxy URL you paste in the panel. Photorealistic 3D (Google) and voice stay on the local LaptopROG install (`C:\Users\user\tools\gods-eye-view`, `npm run dev`, http://localhost:4173/).
