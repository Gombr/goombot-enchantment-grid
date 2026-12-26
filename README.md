# Goombot Enchantment Grid

Publish the contents of this folder together at the root of a GitHub Pages site or in a project subdirectory. Keep the Images directory and filename capitalization intact. All dependencies are local. No Discord credentials, server code, or build step are needed to serve the site.

For local testing, run `python -m http.server 8149 --bind 127.0.0.1` from this folder and open [the viewer](http://127.0.0.1:8149/). Opening index.html directly from disk will block the workers.

## Using the grid

Choose a card and read the row first, then the column. None skips that pass. Hover to see the order or click to enlarge. Click anywhere or press Escape to close.

Paint card previews changes across the grid as you adjust the controls. Confirm or click outside to keep changes for this session. Cancel restores the settings from when you opened the menu. Reset returns to the bot defaults. These controls only affect this page.

## Rendering

The viewer runs the bot's Jimp effects at the source resolution. Regular enchantments reserve 80 source pixels for the nameplate and apply its tint after each pass. Paint scales the 80-pixel protection from the album's 402-pixel height. Exclusives use the whole image. Timed distortion and random effects naturally vary between renders.

The final resize, border and WebP encoding use wasm-vips 0.0.19 (libvips 8.18.7). The first visit may reload once so isolation.js can supply the isolation headers needed by WebAssembly workers on static hosting. Use HTTPS or localhost. If isolation is unavailable, the status shows **Canvas fallback**. Browser PNG decoding, resizing, compositing and WebP compression can then differ from the bot.

See licenses.txt, vips-LICENSE.txt and THIRD-PARTY-NOTICES.md for dependency notices.
