// Mirror Sharp's RGBA resize, default frame and /album paintcard WebP preview.
function framePreview(vips, pixels, border, raw, debug = false) {
  const handles = [];
  const keep = image => { handles.push(image); return image; };
  const rgba = (data, w, h) => keep(keep(vips.Image.newFromMemory(data, w, h, 4, 'uchar')).copy({interpretation:'srgb'}));
  function resize(data) {
    const source = rgba(data, raw.width, raw.height);
    const premultiplied = keep(keep(source.premultiply()).cast('uchar'));
    const scaled = keep(premultiplied.resize(240 / raw.width, {vscale:361 / raw.height}));
    return keep(keep(scaled.unpremultiply()).cast('uchar'));
  }
  try {
    let image;
    if (border) {
      const blank = rgba(new Uint8Array(267 * 402 * 4), 267, 402);
      image = keep(blank.composite([resize(pixels), resize(border)], [vips.BlendMode.over, vips.BlendMode.over],
        {x:[13,13], y:[20,20], compositing_space:'srgb'}));
    } else {
      image = rgba(pixels, raw.width, raw.height);
    }
    return debug ? image.writeToMemory() : image.webpsaveBuffer({Q:90, effort:0, keep:vips.ForeignKeep.none});
  } finally {
    for (const handle of handles.reverse()) handle.delete();
  }
}


