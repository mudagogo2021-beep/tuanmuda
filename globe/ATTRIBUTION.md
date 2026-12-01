# Tuan Muda Globe — attribution and licenses

This public web page is a **Tuan Muda** edition of [God's Eye View](https://github.com/bilawalsidhu/gods-eye-view) by **Bilawal Sidhu**, version 0.3.0.

## Software

God's Eye View source code is licensed under the **MIT License**, Copyright (c) 2026 Bilawal Sidhu. The MIT license text is in `LICENSE.txt` on this page. Tuan Muda's changes for this static web edition (branding, GitHub Pages base path, Malaysia / Singapore jumps, and the static-host fetch wrapper) are offered under the same MIT license.

God's Eye View™ is a trademark of Metaversity LLC, used under license by Halfpixel, Inc., as stated in the upstream project.

## What this web edition includes — and what it does not

GitHub Pages can only serve static files. It cannot run the local Node proxy that the full God's Eye View app uses on a computer (for example the LaptopROG install at `http://localhost:4173/`).

**Tried and kept, keyless, in the browser:**

- Esri World Imagery satellite basemap, with OpenStreetMap as the fallback
- Keyless Re:Earth terrain
- USGS earthquakes (fetched directly from USGS; CORS-open)
- Satellites (CelesTrak TLE and SATCAT groups, fetched directly; CelesTrak's `active` catalog may still be refused in some browsers because the local app sends a descriptive User-Agent the browser cannot set)
- Launches (Launch Library 2 public recent-launch feed, fetched directly)
- Built-in traffic simulation on OpenFreeMap road tiles (live TomTom flow speeds are off)
- Keyless coordinate / bundled-city search, including Kuala Lumpur and Singapore presets added for this edition

**Needs the local God's Eye View server (and in some cases an API key you add only on that machine, never in this chat or in this public page):**

- Live flights (OpenSky is proxied locally; anonymous browser access is not relied on here)
- Military traffic, ships (AISStream), public cameras, radio click-through, fires (NASA FIRMS), news, rail, transit, weather/wind/cyclones, routing, geocoding beyond bundled names, voice, and photorealistic 3D (Cesium ion or Google Maps)

The TeleGeography submarine-cable dataset (CC BY-NC-SA 3.0, not for commercial use without a separate license) and the Bhote Koshi 2026 event imagery (CC BY-NC 4.0) are **not shipped** in this public web edition.

## Third-party data (not covered by the MIT license)

Live and bundled data remain owned by their sources and are subject to those sources' terms. See `DATA_SOURCES.md` and `THIRD_PARTY_NOTICES.md` in this folder, copied from upstream. In short:

- Esri World Imagery — Esri terms; used here as the keyless basemap the upstream app already uses
- OpenStreetMap and OpenFreeMap — ODbL / OSM terms; attribution on the map
- Re:Earth keyless terrain — used as the upstream keyless terrain
- USGS earthquake feed — U.S. public data
- CelesTrak — used under CelesTrak's terms
- Launch Library 2 / The Space Devs — public API, optional paid token not used here
- Other layers that appear in the UI but read "unavailable" are left visible so the catalog stays honest; they are not filled with invented data

Do not paste API keys into this website, into chat, or into a pull request.
