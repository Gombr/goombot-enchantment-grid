importScripts('imaging.min.js', 'enchantment-effects.js');

// Keep each worker's column assignments stable for fast post-enchantment paint.
let source, exclusive, painted;
const cache = new Map();
onmessage = async ({data}) => {
  try {
    if (data.source) {
      source = data.source;
      exclusive = data.exclusive;
      cache.clear();
      painted = null;
      return;
    }
    const {index, names, settings, revision} = data;
    const {width, height} = source.raw;
    const rows = height - (exclusive ? 0 : Math.round(height * PROTECTED_BOTTOM_PX / 402));
    const paint = layer => paintLayer(layer, settings, rows, settings.flipped);
    const after = settings.enchantAfter;
    if (!after && painted?.revision !== revision) painted = {revision, layer:paint(source)};
    const base = after ? source : painted.layer;
    let layer = base === source && cache.get(index);
    if (!layer) {
      layer = base;
      if (names.length) {
        let image = new Jimp({width, height, data:Buffer.from(base.input)});
        for (const name of names) image = await applyEnchantment(image, name, exclusive);
        layer = {raw:source.raw, input:image.bitmap.data};
      }
      if (base === source) cache.set(index, layer);
    }
    const pixels = new Uint8Array((after ? paint(layer) : layer).input);
    postMessage({index, revision, pixels}, [pixels.buffer]);
  } catch (error) {
    postMessage({error:String(error), revision:data.revision});
  }
};
