importScripts('frame.js');
let engine, source, border;
async function initialize() {
  if (!crossOriginIsolated) return;
  try {
    importScripts('vips.js');
    engine = await Vips({dynamicLibraries:[], mainScriptUrlOrBlob:new URL('vips.js', location.href).href});
    engine.concurrency(1);
    engine.Cache.max(0);
  } catch (error) {
    console.warn('Using canvas for framing', error);
    engine = null;
  }
}
const ready = initialize();

async function load(file) {
  const response = await fetch('Images/' + encodeURIComponent(file));
  if (!response.ok) throw Error('Could not load ' + file);
  if (engine) {
    const image = engine.Image.newFromBuffer(new Uint8Array(await response.arrayBuffer()));
    const rgba = image.bands === 3 ? image.addalpha() : image;
    try {
      return {raw:{width:image.width,height:image.height},input:new Uint8Array(rgba.writeToMemory())};
    } finally {
      if (rgba !== image) rgba.delete();
      image.delete();
    }
  }
  const bitmap = await createImageBitmap(await response.blob());
  const {width, height} = bitmap;
  const ctx = new OffscreenCanvas(width,height).getContext('2d');
  ctx.drawImage(bitmap,0,0);
  bitmap.close();
  return {raw:{width,height},input:ctx.getImageData(0,0,width,height).data};
}

function canvasPreview(pixels) {
  const {width,height} = source.raw;
  const scratch = new OffscreenCanvas(width,height);
  const output = new OffscreenCanvas(267,402);
  const ctx = output.getContext('2d');
  ctx.imageSmoothingQuality = 'high';
  for (const layer of border ? [pixels,border.input] : [pixels]) {
    scratch.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(layer),width,height),0,0);
    if (border) ctx.drawImage(scratch,13,20,240,361);
    else ctx.drawImage(scratch,0,0);
  }
  return output.convertToBlob({type:'image/webp',quality:0.9});
}

let current;
onmessage = async ({data}) => {
  const {card, id, revision, index, pixels} = data;
  try {
    if (card) {
      current = id;
      await ready;
      const pair = await Promise.all([load(card.file), card.rarity === 'exclusive' ? null : load(card.rarity+'.png')]);
      if (id !== current) return;
      [source,border] = pair;
      postMessage({id,source,exact:!!engine});
    } else if (id === current) {
      const blob = engine
        ? new Blob([framePreview(engine,pixels,border?.input,source.raw)], {type:'image/webp'})
        : await canvasPreview(pixels);
      postMessage({id,revision,index,blob});
    }
  } catch (error) {
    postMessage({id,revision,error:String(error.message || error)});
  }
};
