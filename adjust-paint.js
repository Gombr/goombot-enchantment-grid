function adjustPaint(settings, button) {
  const id = button.customId;
  if (id.startsWith('hue_')) {
    settings.hue = id === 'hue_reset' ? 0 : settings.hue + Number(id.slice(4));
    if (settings.hue > 180) settings.hue -= 360;
    if (settings.hue < -180) settings.hue += 360;
  } else if (id.startsWith('brightness_')) {
    const value = id === 'brightness_reset' ? 1 : settings.brightness + Number(id.slice(11));
    settings.brightness = Math.round(Math.max(0, Math.min(4, value)) * 10) / 10;
  } else if (id === 'saturation_select') {
    settings.saturation = Number(button.values[0]);
  } else if (id === 'invert_toggle') {
    settings.inverted = !settings.inverted;
  } else if (id === 'flip_toggle') {
    settings.flipped = !settings.flipped;
  } else if (id === 'enchant_toggle') {
    settings.enchantAfter = !settings.enchantAfter;
  } else if (id === 'reset_all') {
    Object.assign(settings, { hue: 0, saturation: 3, brightness: 1, inverted: false });
    if ('flipped' in settings) settings.flipped = false;
    if ('enchantAfter' in settings) settings.enchantAfter = false;
  }
}
