# Minecraft Color Games

Mobile-friendly collection of Minecraft mini-games for Minecraft Java Edition 26.3.

## Version 0.8.0
- Improved Minecraft texture loading with a version-matched MC Assets URL plus a latest-assets fallback.
- Added a clearer texture-load error instead of leaving an empty image area.
- Reworked Colorle's mystery color into a visible Minecraft-style 3D block, including the guess-history swatches.
- Added cache-busting version parameters to the app, styles and block data scripts so browsers request the current files.

## Previous version: 0.7.1
- Fixed block image display by loading visible texture images without unnecessary cross-origin canvas restrictions.
- Colorle displays the mystery color as a Minecraft-style block instead of a plain flat square.

## Game content
- **Guess the Block**: five rounds, HEX input and HSB sliders, 0–1000 points per round.
- **Colorle**: guess a vanilla block from its average texture color in six tries.
- The complete Minecraft Java 26.3 vanilla block registry contains 1,286 block types; invisible technical blocks are excluded from random guessing rounds.
- Minecraft Krillion has been removed from the website.

## Data and assets
- Block names and IDs are loaded from the local `blocks-26.3.json` registry file.
- Texture images are loaded from the version-matched Minecraft 26.3 asset mirror at [MC Assets](https://mcasset.cloud/26.3/assets/minecraft/textures/block).
- The game measures texture average colors in the browser when the image host permits canvas access. Some blocks without a directly matching texture use generated texture candidates.

## Run locally
Open `index.html` through a local static web server.

## Deploy
GitHub Pages serves the `main` branch from the repository root.

Unofficial fan project; not affiliated with Mojang or Microsoft. Minecraft assets are the property of their respective owners.
