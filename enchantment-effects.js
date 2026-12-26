// Generated from the bot rendering functions. Run node .grid-tools/build.cjs from the bot project to refresh.

const { Jimp, BlendMode, Buffer } = Imaging;

const ENCHANTMENTS = {
  "Abyssal Vision": {
    effects: ["fisheye", "magenta_overlay"],
    description: "Warped by the depths of the void",
    emoji: "🌀"
  },
  "Golden Bloom": {
    effects: ["golden_tint", "bloom_glow"],
    description: "A Midas Vision",
    emoji: "💫"
  },
  "Infernal Chaos": {
    effects: ["infernal_hue_shift", "flame_distort", "yellow_sparks"],
    description: "Consumed by hellfire",
    emoji: "🔥"
  },
  "Magical Whimsy": {
    effects: ["rainbow_shift", "sparkle_overlay"],
    description: "Imbued with fairy energy",
    emoji: "🎭"
  },
  "Deepfried": {
    effects: ["deep_fry", "contrast_boost", "sharpen_edges"],
    description: "Overcooked to perfection",
    emoji: "🍟"
  },
  "Holographic": {
    effects: ["hologram_shift", "prism_effect"],
    description: "Shimmering with digital light",
    emoji: "🌈"
  },
  "Negative": {
    effects: ["invert_colors"],
    description: "Reversed into shadow",
    emoji: "📸"
  },
  "Ethereal Mist": {
    effects: ["pastel_shift"],
    description: "Shrouded in fog",
    emoji: "🌫️"
  }
};

async function applyEnchantedNameTag(image) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const nameTagStart = height - 80; // Bottom 80 pixels

  // Apply hue shift and saturation boost to the name tag area
  image.scan(0, nameTagStart, width, 80, function(x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    // Convert RGB to HSV
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    let s = 0;
    const v = max / 255;

    if (delta !== 0) {
      s = delta / max;

      if (max === r) {
        h = ((g - b) / delta) % 6;
      } else if (max === g) {
        h = (b - r) / delta + 2;
      } else {
        h = (r - g) / delta + 4;
      }
    }

    h = h * 60; // Convert to degrees
    if (h < 0) h += 360;

    // Apply transformations
    h = (h - 150 + 360) % 360; // Shift hue by -150 degrees
    s = Math.min(1, s * 1.2); // Increase saturation by 20%

    // Convert back to RGB
    const c = v * s;
    const x_chroma = c * (1 - Math.abs(((h / 60) % 2) - 1));
    const m = v - c;

    let newR, newG, newB;
    if (h < 60) {
      newR = c; newG = x_chroma; newB = 0;
    } else if (h < 120) {
      newR = x_chroma; newG = c; newB = 0;
    } else if (h < 180) {
      newR = 0; newG = c; newB = x_chroma;
    } else if (h < 240) {
      newR = 0; newG = x_chroma; newB = c;
    } else if (h < 300) {
      newR = x_chroma; newG = 0; newB = c;
    } else {
      newR = c; newG = 0; newB = x_chroma;
    }

    this.bitmap.data[idx] = Math.min(255, Math.max(0, (newR + m) * 255));
    this.bitmap.data[idx + 1] = Math.min(255, Math.max(0, (newG + m) * 255));
    this.bitmap.data[idx + 2] = Math.min(255, Math.max(0, (newB + m) * 255));
  });

  return image;
}

async function applyFisheye(image, isExclusive = false) {
  // Manual fisheye implementation since FisheyeOptions usage might vary
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const centerX = width / 2;
  const centerY = height / 2;
  const radius = Math.min(centerX, centerY);

  const clone = image.clone();
  const protectedHeight = height - (isExclusive ? 0 : 80);

  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < radius) {
      const distortion = Math.pow(distance / radius, 0.5); // Fisheye curve
      const newDistance = distortion * radius;
      const angle = Math.atan2(dy, dx);

      const sourceX = Math.round(centerX + Math.cos(angle) * newDistance);
      const sourceY = Math.round(centerY + Math.sin(angle) * newDistance);

      if (sourceX >= 0 && sourceX < width && sourceY >= 0 && sourceY < height) {
        const sourceIdx = (sourceY * width + sourceX) * 4;
        this.bitmap.data[idx] = clone.bitmap.data[sourceIdx];
        this.bitmap.data[idx + 1] = clone.bitmap.data[sourceIdx + 1];
        this.bitmap.data[idx + 2] = clone.bitmap.data[sourceIdx + 2];
        this.bitmap.data[idx + 3] = clone.bitmap.data[sourceIdx + 3];
      }
    }
  });

  return image;
}

async function applyMagentaOverlay(image, isExclusive = false) {
  const protectedHeight = image.bitmap.height - (isExclusive ? 0 : 80);

  // Hue shift: -119, Saturation: +19
  image.scan(0, 0, image.bitmap.width, protectedHeight, function(x, y, idx) {
    const r = this.bitmap.data[idx] / 255;
    const g = this.bitmap.data[idx + 1] / 255;
    const b = this.bitmap.data[idx + 2] / 255;

    // Convert RGB to HSL
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    let s = 0;
    let l = (max + min) / 2;

    if (delta !== 0) {
      s = l > 0.5 ? delta / (2 - max - min) : delta / (max + min);

      if (max === r) {
        h = ((g - b) / delta + (g < b ? 6 : 0)) / 6;
      } else if (max === g) {
        h = ((b - r) / delta + 2) / 6;
      } else {
        h = ((r - g) / delta + 4) / 6;
      }
    }

    // Apply hue shift (-119 degrees = -119/360)
    h = (h - 165/360 + 1) % 1;

    // Apply saturation adjustment (+19%)
    s = Math.min(1, Math.max(0, s + 0.10));

    // Convert HSL back to RGB
    let newR, newG, newB;

    if (s === 0) {
      newR = newG = newB = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;

      newR = hue2rgb(p, q, h + 1/3);
      newG = hue2rgb(p, q, h);
      newB = hue2rgb(p, q, h - 1/3);
    }

    // Write back to image
    this.bitmap.data[idx] = Math.round(newR * 255);
    this.bitmap.data[idx + 1] = Math.round(newG * 255);
    this.bitmap.data[idx + 2] = Math.round(newB * 255);
  });

  return image;
}

// applyGoldenTint: desat → invert → 3-peak chrome curve → amber overlay
async function applyGoldenTint(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // --- Work only on a copy of the "safe" area ---
  const working = image.clone().crop({ x: 0, y: 0, w: width, h: protectedHeight });

  // 1. Desaturate to grayscale
  working.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    const r = this.bitmap.data[idx + 0];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    const gray = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
    this.bitmap.data[idx + 0] = gray;
    this.bitmap.data[idx + 1] = gray;
    this.bitmap.data[idx + 2] = gray;
  });

  // 2. Invert for glowy highlights
  working.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    this.bitmap.data[idx + 0] = 255 - this.bitmap.data[idx + 0];
    this.bitmap.data[idx + 1] = 255 - this.bitmap.data[idx + 1];
    this.bitmap.data[idx + 2] = 255 - this.bitmap.data[idx + 2];
  });

  // 3. Build enhanced 3-wave luminance mapping
  const lookupR = new Uint8Array(256);
  const lookupG = new Uint8Array(256);
  const lookupB = new Uint8Array(256);

  for (let v = 0; v < 256; v++) {
    const t = v / 255;
    let curved = Math.pow(t, 0.7);
    curved += 0.35 * Math.sin(t * Math.PI * 6);
    curved += 0.15 * Math.sin(t * Math.PI * 12);
    curved = Math.min(1, Math.max(0, curved));

    const r = Math.round(30 + (255 - 30) * curved);
    const g = Math.round(20 + (210 - 20) * curved);
    const b = Math.round(5 + (100 - 5) * curved);

    lookupR[v] = r;
    lookupG[v] = g;
    lookupB[v] = b;
  }

  // 4. Apply mapping with amber overlay
  working.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    const lum = this.bitmap.data[idx];
    const oa = this.bitmap.data[idx + 3];
    if (oa === 0) return;

    let gr = lookupR[lum];
    let gg = lookupG[lum];
    let gb = lookupB[lum];

    const amberShift = (Math.sin((x + y) * 0.03) + 1) * 0.12;
    const secondaryShift = (Math.cos((x * 0.02) + (y * 0.04)) + 1) * 0.08;

    gr = Math.min(255, gr + 25 * amberShift + 15 * secondaryShift);
    gg = Math.min(255, gg + 20 * amberShift + 10 * secondaryShift);
    gb = Math.max(0, gb - 15 * amberShift - 5 * secondaryShift);

    this.bitmap.data[idx + 0] = gr;
    this.bitmap.data[idx + 1] = gg;
    this.bitmap.data[idx + 2] = gb;
  });

  // 5. Contrast & saturation (only applied to top part)
  try {
    working.contrast(0.25);
    working.color([{ apply: "saturate", params: [30] }]);
  } catch (e) {
    console.warn("Color adjustment failed:", e.message);
  }

  // --- Composite the processed top part back onto the original image ---
  image.composite(working, 0, 0);

  return image;
}



async function applyBloomGlow(image, isExclusive = false) {
  // Create multiple blur passes for better glow
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Create a bright mask of the image (excluding bottom pixels if needed)
  const brightMask = image.clone();

  // Clear the bottom area of the bright mask if not exclusive
  if (!isExclusive) {
    brightMask.scan(0, protectedHeight, width, 80, function(x, y, idx) {
      this.bitmap.data[idx] = 0;
      this.bitmap.data[idx + 1] = 0;
      this.bitmap.data[idx + 2] = 0;
      this.bitmap.data[idx + 3] = 255;
    });
  }

  brightMask.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    // Only keep bright areas for glow
    const brightness = (r + g + b) / 3;
    if (brightness > 100) {
      this.bitmap.data[idx] = Math.min(255, r * 1.5);
      this.bitmap.data[idx + 1] = Math.min(255, g * 1.5);
      this.bitmap.data[idx + 2] = Math.min(255, b * 1.5);
    } else {
      this.bitmap.data[idx] = 0;
      this.bitmap.data[idx + 1] = 0;
      this.bitmap.data[idx + 2] = 0;
    }
  });

  // Create glow effect
  const glow1 = brightMask.clone().blur(3);
  const glow2 = brightMask.clone().blur(6);
  const glow3 = brightMask.clone().blur(12);

  // Composite glows with different opacities
  return image.composite(glow3, 0, 0, { mode: BlendMode.SCREEN, opacitySource: 0.4 })
              .composite(glow2, 0, 0, { mode: BlendMode.SCREEN, opacitySource: 0.3 })
              .composite(glow1, 0, 0, { mode: BlendMode.SCREEN, opacitySource: 0.2 });
}

// Enhanced Infernal Chaos - stronger red/orange hue shift
async function applyInfernalHueShift(image, isExclusive = false) {
  const protectedHeight = image.bitmap.height - (isExclusive ? 0 : 80);

  image.scan(0, 0, image.bitmap.width, protectedHeight, function(x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    // Convert to HSV for better color manipulation
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === r) {
        h = ((g - b) / delta) % 6;
      } else if (max === g) {
        h = (b - r) / delta + 2;
      } else {
        h = (r - g) / delta + 4;
      }
    }
    h = h * 60;
    if (h < 0) h += 360;

    const s = max === 0 ? 0 : delta / max;
    const v = max / 255;

    // Shift hue towards red/orange (0-60 degrees)
    let targetHue;
    if (h >= 0 && h <= 60) {
      // Already red/orange, enhance it
      targetHue = h;
    } else if (h > 60 && h <= 180) {
      // Yellow to cyan, shift toward orange
      targetHue = 30;
    } else {
      // Everything else shifts to red
      targetHue = 10;
    }

    // Blend original hue with target
    const blendFactor = 0.7;
    const newH = h * (1 - blendFactor) + targetHue * blendFactor;

    // Increase saturation and slightly boost value for intensity
    const newS = Math.min(1, s * 1.3);
    const newV = Math.min(1, v * 1.1);

    // Convert back to RGB
    const c = newV * newS;
    const x_chroma = c * (1 - Math.abs(((newH / 60) % 2) - 1));
    const m = newV - c;

    let newR, newG, newB;
    if (newH < 60) {
      newR = c; newG = x_chroma; newB = 0;
    } else if (newH < 120) {
      newR = x_chroma; newG = c; newB = 0;
    } else if (newH < 180) {
      newR = 0; newG = c; newB = x_chroma;
    } else if (newH < 240) {
      newR = 0; newG = x_chroma; newB = c;
    } else if (newH < 300) {
      newR = x_chroma; newG = 0; newB = c;
    } else {
      newR = c; newG = 0; newB = x_chroma;
    }

    this.bitmap.data[idx] = Math.min(255, (newR + m) * 255);
    this.bitmap.data[idx + 1] = Math.min(255, (newG + m) * 255);
    this.bitmap.data[idx + 2] = Math.min(255, (newB + m) * 255);
  });

  return image;
}

// Enhanced flame distortion with heatwave effect
async function applyFlameDistort(image, isExclusive = false) {
  const clone = image.clone();
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    // Multi-layered flame distortion for more realistic heat waves
    const time = Date.now() * 0.001; // Animated effect base
    const flameX = Math.sin(y * 0.02 + time) * 12 + Math.sin(y * 0.05) * 8;
    const flameY = Math.sin(x * 0.015 + time * 0.7) * 6 + Math.cos(x * 0.03) * 4;

    // Add vertical heat wave distortion (stronger at bottom)
    const heatIntensity = (protectedHeight - y) / protectedHeight;
    const heatWaveX = Math.sin(y * 0.08 + x * 0.02) * 15 * heatIntensity;
    const heatWaveY = Math.sin(x * 0.06 + y * 0.03) * 8 * heatIntensity;

    const totalX = flameX + heatWaveX;
    const totalY = flameY + heatWaveY;

    const sourceX = Math.max(0, Math.min(width - 1, Math.round(x + totalX)));
    const sourceY = Math.max(0, Math.min(height - 1, Math.round(y + totalY)));
    const sourceIdx = (sourceY * width + sourceX) * 4;

    this.bitmap.data[idx] = clone.bitmap.data[sourceIdx];
    this.bitmap.data[idx + 1] = clone.bitmap.data[sourceIdx + 1];
    this.bitmap.data[idx + 2] = clone.bitmap.data[sourceIdx + 2];
    this.bitmap.data[idx + 3] = clone.bitmap.data[sourceIdx + 3];
  });

  return image;
}

// Add yellow sparks effect for Infernal Chaos
async function applyYellowSparks(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    // Create spark pattern using noise-like function
    const sparkNoise = Math.sin(x * 0.3) * Math.cos(y * 0.4) +
                       Math.sin(x * 0.7 + y * 0.2) * Math.cos(x * 0.1 + y * 0.8);

    // Random spark probability - very sparse
    const sparkChance = Math.abs(sparkNoise) > 1.8 && Math.random() < 0.02;

    if (sparkChance) {
      const intensity = Math.random() * 0.8 + 0.2;
      const sparkR = Math.min(255, this.bitmap.data[idx] + 200 * intensity);
      const sparkG = Math.min(255, this.bitmap.data[idx + 1] + 180 * intensity);
      const sparkB = Math.max(0, this.bitmap.data[idx + 2] - 50 * intensity);

      this.bitmap.data[idx] = sparkR;
      this.bitmap.data[idx + 1] = sparkG;
      this.bitmap.data[idx + 2] = sparkB;
    }
  });

  return image;
}

// New ethereal effects for "Ethereal Mist"
async function applyDreamyBlur(image, isExclusive = false) {
  const protectedHeight = image.bitmap.height - (isExclusive ? 0 : 80);

  // Create selective blur - blur background more than foreground
  const workingImage = image.clone();
  await workingImage.blur(2);

  // Blend original and blurred based on brightness (keep bright areas sharper)
  image.scan(0, 0, image.bitmap.width, protectedHeight, function(x, y, idx) {
    const brightness = (this.bitmap.data[idx] + this.bitmap.data[idx + 1] + this.bitmap.data[idx + 2]) / 3;
    const blurFactor = Math.max(0.3, (255 - brightness) / 255);

    const origR = this.bitmap.data[idx];
    const origG = this.bitmap.data[idx + 1];
    const origB = this.bitmap.data[idx + 2];

    const blurR = workingImage.bitmap.data[idx];
    const blurG = workingImage.bitmap.data[idx + 1];
    const blurB = workingImage.bitmap.data[idx + 2];

    this.bitmap.data[idx] = Math.round(origR * (1 - blurFactor) + blurR * blurFactor);
    this.bitmap.data[idx + 1] = Math.round(origG * (1 - blurFactor) + blurG * blurFactor);
    this.bitmap.data[idx + 2] = Math.round(origB * (1 - blurFactor) + blurB * blurFactor);
  });

  return image;
}

async function applySoftGlow(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Create soft glow mask
  const glowMask = image.clone();

  // Clear protected area if not exclusive
  if (!isExclusive) {
    glowMask.scan(0, protectedHeight, width, 80, function(x, y, idx) {
      this.bitmap.data[idx] = 0;
      this.bitmap.data[idx + 1] = 0;
      this.bitmap.data[idx + 2] = 0;
      this.bitmap.data[idx + 3] = 255;
    });
  }

  // Create ethereal glow with soft colors
  await glowMask.blur(8);
  glowMask.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    this.bitmap.data[idx] = Math.min(255, this.bitmap.data[idx] * 0.6 + 40);
    this.bitmap.data[idx + 1] = Math.min(255, this.bitmap.data[idx + 1] * 0.7 + 30);
    this.bitmap.data[idx + 2] = Math.min(255, this.bitmap.data[idx + 2] * 0.8 + 50);
  });

  return image.composite(glowMask, 0, 0, { mode: BlendMode.SCREEN, opacitySource: 0.4 });
}

async function applyPastelShift(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Step 1: Create edge map using simple edge detection
  const edges = new Array(width * protectedHeight);

  // Simple edge detection by comparing neighboring pixels
  for (let y = 1; y < protectedHeight - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4;
      const currentR = image.bitmap.data[idx];
      const currentG = image.bitmap.data[idx + 1];
      const currentB = image.bitmap.data[idx + 2];
      const currentGray = 0.299 * currentR + 0.587 * currentG + 0.114 * currentB;

      // Check 4 neighboring pixels
      const rightIdx = (y * width + (x + 1)) * 4;
      const bottomIdx = ((y + 1) * width + x) * 4;

      const rightR = image.bitmap.data[rightIdx];
      const rightG = image.bitmap.data[rightIdx + 1];
      const rightB = image.bitmap.data[rightIdx + 2];
      const rightGray = 0.299 * rightR + 0.587 * rightG + 0.114 * rightB;

      const bottomR = image.bitmap.data[bottomIdx];
      const bottomG = image.bitmap.data[bottomIdx + 1];
      const bottomB = image.bitmap.data[bottomIdx + 2];
      const bottomGray = 0.299 * bottomR + 0.587 * bottomG + 0.114 * bottomB;

      // Calculate edge strength
      const edgeX = Math.abs(currentGray - rightGray);
      const edgeY = Math.abs(currentGray - bottomGray);
      const edgeStrength = Math.sqrt(edgeX * edgeX + edgeY * edgeY);

      edges[y * width + x] = edgeStrength;
    }
  }

  // Fill border pixels with 0
  for (let x = 0; x < width; x++) {
    edges[0 * width + x] = 0; // Top row
    if (protectedHeight > 1) {
      edges[(protectedHeight - 1) * width + x] = 0; // Bottom row
    }
  }
  for (let y = 0; y < protectedHeight; y++) {
    edges[y * width + 0] = 0; // Left column
    edges[y * width + (width - 1)] = 0; // Right column
  }

  // Step 2: Apply sketch effect using Jimp's scan method
  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    // Convert to grayscale
    const gray = 0.299 * r + 0.587 * g + 0.114 * b;

    // Get edge intensity at this pixel
    const edgeIntensity = edges[y * width + x] || 0;

    // Create sketch base - make most areas light/white
    let sketchBase = gray + (255 - gray) * 0.75;

    // Emphasize edges by making them darker
    const edgeThreshold = 15; // Adjust this to control edge sensitivity
    if (edgeIntensity > edgeThreshold) {
      const edgeMultiplier = Math.min(1, edgeIntensity / 50);
      sketchBase = sketchBase * (1 - edgeMultiplier * 0.7);
    }

    // Add subtle pastel coloring
    const pastelStrength = 0.12;
    const colorDeviation = [(r - gray), (g - gray), (b - gray)];

    const finalR = sketchBase + colorDeviation[0] * pastelStrength;
    const finalG = sketchBase + colorDeviation[1] * pastelStrength;
    const finalB = sketchBase + colorDeviation[2] * pastelStrength;

    // Clamp values to valid range
    this.bitmap.data[idx] = Math.max(0, Math.min(255, Math.round(finalR)));
    this.bitmap.data[idx + 1] = Math.max(0, Math.min(255, Math.round(finalG)));
    this.bitmap.data[idx + 2] = Math.max(0, Math.min(255, Math.round(finalB)));
  });

  return image;
}

// Bubblegum neon funk 80s style — with Magenta bin + wobble fix + purple-safe jitter
async function applyRainbowShift(image, isExclusive = false) {
  const protectedHeight = image.bitmap.height - (isExclusive ? 0 : 80);

  // === PREPASS: Hue dominance sampling (unchanged) ===
  const hueBins = new Array(36).fill(0);
  const totalPixels = image.bitmap.width * protectedHeight;

  image.scan(0, 0, image.bitmap.width, protectedHeight, function (x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const d = max - min;

    let h = 0;
    if (d !== 0) {
      if (max === r) h = ((g - b) / d) % 6;
      else if (max === g) h = (b - r) / d + 2;
      else h = (r - g) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }
    hueBins[Math.floor(h / 10)]++;
  });

  const dominantCount = Math.max(...hueBins);
  const dominantBin = hueBins.indexOf(dominantCount) * 10;
  const dominance = dominantCount / totalPixels;
  const doDominanceFix = dominance > 0.35;

  const angDist = (a, b) => {
    const d = Math.abs(a - b);
    return Math.min(d, 360 - d);
  };

  // === MAIN PASS ===
  image.scan(0, 0, image.bitmap.width, protectedHeight, function (x, y, idx) {
    const origR = this.bitmap.data[idx];
    const origG = this.bitmap.data[idx + 1];
    const origB = this.bitmap.data[idx + 2];
    const lum = (origR + origG + origB) / 3;

    // === RGB→Hue (for purple-safe logic) ===
    const max = Math.max(origR, origG, origB);
    const min = Math.min(origR, origG, origB);
    const d = max - min;
    let h = 0;
    if (d !== 0) {
      if (max === origR) h = ((origG - origB) / d) % 6;
      else if (max === origG) h = (origB - origR) / d + 2;
      else h = (origR - origG) / d + 4;
      h *= 60;
      if (h < 0) h += 360;
    }

    // === (B) wobble bias normalized + (C) purple-safe amplitude ===
    let wobbleA = (Math.sin(x * 0.02) + Math.cos(y * 0.015)) * 12;

    // purple safe band (Vivian): 260°–330°
    if (h > 260 && h < 330) wobbleA *= 0.7;

    // rebalance wobble weighting (less blue bias)
    let r = origR + wobbleA;
    let g = origG + wobbleA * 0.8;
    let b = origB + wobbleA * 0.9;

    // === Palette classification bins (A adds Magenta) ===
    const isYellow  = (r > 180 && g > 160 && b < 120);
    const isGreen   = (g > r && g > b);
    const isBlue    = (b > r && b > g);
    const isRed     = (r > g && r > b);

    // NEW: magenta bin (Vivian fix)
    const isMagenta =
      (origR > 170 && origB > 170 && origG < 150) ||
      (h > 260 && h < 330);  // hue fallback for noisy purple

    // brown → yellow
    const isBrown =
      origR > origG && origG > origB &&
      origB < 140 &&
      (origR - origB) > 40 &&
      lum > 70 && lum < 190;

    // white/gray → pastel candy
    const isBrightWhite =
      lum > 220 &&
      Math.abs(origR - origG) < 30 &&
      Math.abs(origR - origB) < 30;

    const isMidGray =
      lum > 140 && lum < 200 &&
      Math.abs(origR - origG) < 25 &&
      Math.abs(origR - origB) < 25;

    const isWarmGray = isMidGray && origR > origB;
    const isCoolGray = isMidGray && origB > origR;

    // === Palette mapping with Magenta inserted ===
    if (isBrightWhite) {
      r = 255; g = 172; b = 220;
    } else if (isBrown) {
      r = 255; g = 220; b = 150; // r = 255; g = 240; b = 110;  OR   r = 240; g = 179; b = 141;
    } else if (isWarmGray) {
      r = 255; g = 200; b = 160;
    } else if (isCoolGray) {
      r = 120; g = 200; b = 255;
    } else if (isMagenta) {
      r = 255; g = 110; b = 255; // Magenta candy pastel
    } else {
      if (isYellow)      { r = 255; g = 240; b = 150; }
      else if (isGreen)  { r = 0;   g = 220; b = 190; }
      else if (isBlue)   { r = 90;  g = 180; b = 255; }
      else if (isRed)    { r = 255; g = 40;  b = 180; }
    }

    // === wave (B) rebalance: less blue overweight ===
    const wave = Math.sin(x * 0.018) + Math.cos(y * 0.022);

    r += wave * 18;
    g += wave * 17;
    b += wave * 20;

    // === Dominance collapse fix (unchanged) ===
    if (doDominanceFix) {
      const max2 = Math.max(r, g, b);
      const min2 = Math.min(r, g, b);
      const d2 = max2 - min2;
      let h2 = 0;
      if (d2 !== 0) {
        if (max2 === r) h2 = ((g - b) / d2) % 6;
        else if (max2 === g) h2 = (b - r) / d2 + 2;
        else h2 = (r - g) / d2 + 4;
        h2 *= 60;
        if (h2 < 0) h2 += 360;
      }
      const dist = angDist(h2, dominantBin);
      if (dist < 20) h2 += (dist / 20) * 15;
      r = r * 0.9 + origR * 0.1;
      g = g * 0.9 + origG * 0.1;
      b = b * 0.9 + origB * 0.1;
    }

    // === blend back for definition ===
    const blend = 0.35;
    r = r * (1 - blend) + origR * blend;
    g = g * (1 - blend) + origG * blend;
    b = b * (1 - blend) + origB * blend;

    // === microcontrast (unchanged) ===
    const lum2 = (r + g + b) / 3;
    r = r * 0.9 + (r - lum2) * 0.4;
    g = g * 0.9 + (g - lum2) * 0.4;
    b = b * 0.9 + (b - lum2) * 0.4;

    this.bitmap.data[idx]     = Math.min(255, Math.max(0, r));
    this.bitmap.data[idx + 1] = Math.min(255, Math.max(0, g));
    this.bitmap.data[idx + 2] = Math.min(255, Math.max(0, b));
  });

  return image;
}








// Adds white/pink/purple sparkles with a more magical pattern
async function applySparkleOverlay(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Generate bubble centers
  const bubbleCount = Math.floor((width * height) / 9000); // density scales with resolution
  const bubbles = [];

  for (let i = 0; i < bubbleCount; i++) {
    bubbles.push({
      x: Math.random() * width,
      y: Math.random() * protectedHeight,
      r: 12 + Math.random() * 28, // radius
      tint: Math.floor(Math.random() * 5) // 5 neon tints
    });
  }

  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    let r = this.bitmap.data[idx];
    let g = this.bitmap.data[idx + 1];
    let b = this.bitmap.data[idx + 2];

    for (const bubble of bubbles) {
      const dx = x - bubble.x;
      const dy = y - bubble.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < bubble.r) {
        const fade = 1 - (dist / bubble.r);
        const strength = fade * fade * 0.55; // soft quadratic falloff

        // neon bubble tint
        let br = 255, bg = 255, bb = 255;
        switch (bubble.tint) {
          case 0: br = 255; bg = 40;  bb = 180; break; // magenta
          case 1: br = 0;   bg = 220; bb = 190; break; // teal
          case 2: br = 255; bg = 240; bb = 90;  break; // banana yellow
          case 3: br = 90;  bg = 180; bb = 255; break; // laser blue
          case 4: br = 180; bg = 80;  bb = 255; break; // purple
        }

        // additive bubble glow
        r = Math.min(255, r + br * strength);
        g = Math.min(255, g + bg * strength);
        b = Math.min(255, b + bb * strength);
      }
    }

    this.bitmap.data[idx]     = r;
    this.bitmap.data[idx + 1] = g;
    this.bitmap.data[idx + 2] = b;
  });

  return image;
}




// Softer deepfry effect
async function applyDeepFry(image, isExclusive = false) {
  const protectedHeight = image.bitmap.height - (isExclusive ? 0 : 80);

  // Work on a copy
  let workingImage = image.clone();

  // Step 1: Subtle saturation/brightness boost
  await workingImage.color([
    { apply: "saturate", params: [20] },   // was 50
    { apply: "brighten", params: [5] }     // was 10
  ]);

  // Step 2: Lower contrast
  await workingImage.contrast(0.15); // was 0.35

  // Step 3: Gentle warm tint
  await workingImage.color([
    { apply: "red", params: [8] },   // was 15
    { apply: "green", params: [5] }, // was 10
    { apply: "blue", params: [-5] }  // was -10
  ]);

  // Step 4: Very light grain noise
  workingImage.scan(0, 0, workingImage.bitmap.width, protectedHeight, function (x, y, idx) {
    if (Math.random() < 0.02) { // was 4%
      const noise = (Math.random() - 0.5) * 20; // was -30..30
      this.bitmap.data[idx]     = Math.max(0, Math.min(255, this.bitmap.data[idx] + noise));
      this.bitmap.data[idx + 1] = Math.max(0, Math.min(255, this.bitmap.data[idx + 1] + noise));
      this.bitmap.data[idx + 2] = Math.max(0, Math.min(255, this.bitmap.data[idx + 2] + noise));
    }
  });

  // Step 5: Softer wobble
  const width = workingImage.bitmap.width;
  const height = workingImage.bitmap.height;
  const clone = workingImage.clone();

  workingImage.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    const waveX = Math.round(x + Math.sin(y / 25) * 1.5); // gentler
    const waveY = Math.round(y + Math.cos(x / 30) * 1.5);

    if (waveX >= 0 && waveX < width && waveY >= 0 && waveY < height) {
      const srcIdx = (waveY * width + waveX) * 4;
      this.bitmap.data[idx]     = clone.bitmap.data[srcIdx];
      this.bitmap.data[idx + 1] = clone.bitmap.data[srcIdx + 1];
      this.bitmap.data[idx + 2] = clone.bitmap.data[srcIdx + 2];
      this.bitmap.data[idx + 3] = clone.bitmap.data[srcIdx + 3];
    }
  });

  // Copy result back (excluding bottom pixels if needed)
  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    this.bitmap.data[idx]     = workingImage.bitmap.data[idx];
    this.bitmap.data[idx + 1] = workingImage.bitmap.data[idx + 1];
    this.bitmap.data[idx + 2] = workingImage.bitmap.data[idx + 2];
    this.bitmap.data[idx + 3] = workingImage.bitmap.data[idx + 3];
  });

  return image;
}


// Much softer edge sharpening
async function applySharpenEdges(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  const workingImage = image.clone();

  // Softer kernel (less contrasty than [0,-1,0 / -1,5,-1 / 0,-1,0])
  const kernel = [
    [ 0, -0.25,  0],
    [-0.25, 2, -0.25],
    [ 0, -0.25,  0]
  ];

  for (let y = 1; y < protectedHeight - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      let r = 0, g = 0, b = 0;

      for (let ky = -1; ky <= 1; ky++) {
        for (let kx = -1; kx <= 1; kx++) {
          const pixelIdx = ((y + ky) * width + (x + kx)) * 4;
          const kernelValue = kernel[ky + 1][kx + 1];

          r += workingImage.bitmap.data[pixelIdx] * kernelValue;
          g += workingImage.bitmap.data[pixelIdx + 1] * kernelValue;
          b += workingImage.bitmap.data[pixelIdx + 2] * kernelValue;
        }
      }

      const idx = (y * width + x) * 4;
      image.bitmap.data[idx]     = Math.min(255, Math.max(0, r));
      image.bitmap.data[idx + 1] = Math.min(255, Math.max(0, g));
      image.bitmap.data[idx + 2] = Math.min(255, Math.max(0, b));
    }
  }

  return image;
}

async function applyContrastBoost(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Make a copy to sample from
  const source = image.clone();

  // Center of bulge, shifted 10px up
  const centerX = width / 2;
  const centerY = height / 2 - 40;

  // Radius of bulge area (cover ~60% of image width)
  const maxRadius = Math.min(width, protectedHeight) / 2;

  // Strength of bulge (>1 = stronger, <1 = flatter)
  const bulgeStrength = 1.5;

  // Remap pixels
  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance < maxRadius) {
      // Normalize distance into [0,1]
      const r = distance / maxRadius;

      // Bulge curve: closer to center = stronger pull
      const rn = Math.pow(r, bulgeStrength);

      // Map back into source coordinates
      const srcX = Math.round(centerX + (dx * rn));
      const srcY = Math.round(centerY + (dy * rn));

      if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < protectedHeight) {
        const srcIdx = source.getPixelIndex(srcX, srcY);

        this.bitmap.data[idx + 0] = source.bitmap.data[srcIdx + 0];
        this.bitmap.data[idx + 1] = source.bitmap.data[srcIdx + 1];
        this.bitmap.data[idx + 2] = source.bitmap.data[srcIdx + 2];
        this.bitmap.data[idx + 3] = source.bitmap.data[srcIdx + 3];
      }
    }
    // else: leave pixel unchanged (outside bulge radius or bottom protected area)
  });

  return image;
}

async function applyHologramShift(image, isExclusive = false) {
  // Enhanced rainbow holographic effect
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);
  const clone = image.clone();

  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    // Create rainbow wave patterns
    const waveR = Math.sin((x + y) * 0.02) * 0.5 + 0.5;
    const waveG = Math.sin((x + y) * 0.02 + 2.094) * 0.5 + 0.5; // 120 degrees
    const waveB = Math.sin((x + y) * 0.02 + 4.188) * 0.5 + 0.5; // 240 degrees

    // Sample RGB channels with different shifts for chromatic aberration
    const redX = Math.max(0, Math.min(width - 1, x - 3));
    const blueX = Math.max(0, Math.min(width - 1, x + 3));

    const redIdx = (y * width + redX) * 4;
    const greenIdx = idx;
    const blueIdx = (y * width + blueX) * 4;

    // Apply rainbow color shifting
    const r = clone.bitmap.data[redIdx] * (0.7 + waveR * 0.6);
    const g = clone.bitmap.data[greenIdx + 1] * (0.7 + waveG * 0.6);
    const b = clone.bitmap.data[blueIdx + 2] * (0.7 + waveB * 0.6);

    this.bitmap.data[idx] = Math.min(255, Math.max(0, r));
    this.bitmap.data[idx + 1] = Math.min(255, Math.max(0, g));
    this.bitmap.data[idx + 2] = Math.min(255, Math.max(0, b));
  });

  return image;
}

async function applyPrismEffect(image, isExclusive = false) {
  const width = image.bitmap.width;
  const height = image.bitmap.height;
  const protectedHeight = height - (isExclusive ? 0 : 80);

  // Create rainbow overlay with varying intensity
  image.scan(0, 0, width, protectedHeight, function(x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    // Create rainbow gradient effect
    const rainbow = (x + y * 2) * 0.01;
    const rainbowR = Math.sin(rainbow) * 30;
    const rainbowG = Math.sin(rainbow + 2.094) * 30;
    const rainbowB = Math.sin(rainbow + 4.188) * 30;

    // Blend with original colors
    this.bitmap.data[idx] = Math.min(255, Math.max(0, r + rainbowR));
    this.bitmap.data[idx + 1] = Math.min(255, Math.max(0, g + rainbowG));
    this.bitmap.data[idx + 2] = Math.min(255, Math.max(0, b + rainbowB));
  });

  return image;
}

async function applyInvertColors(
  image,
  isExclusive = false,
  darknessTrigger = 0.72,
  darkThreshold = 75,
  minStops = 0.8,
  maxStops = 3.5,
  power = 1.5,
  gamma = 1.0
) {
  // Explicit protected height: when not exclusive we exclude the bottom 80 pixels.
  const protectedHeight = isExclusive ? image.bitmap.height : (image.bitmap.height - 80);
  const width = image.bitmap.width;

  // === INVERT PASS (operate only on protected area) ===
  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    const r = this.bitmap.data[idx];
    const g = this.bitmap.data[idx + 1];
    const b = this.bitmap.data[idx + 2];

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    let h = 0;
    if (delta !== 0) {
      if (max === r) h = ((g - b) / delta) % 6;
      else if (max === g) h = (b - r) / delta + 2;
      else h = (r - g) / delta + 4;
    }
    h = (h * 60 + 360) % 360;

    const s = max === 0 ? 0 : delta / max;
    const v = max / 255;
    const newV = 1 - v;

    let newH = h;
    const orange = 30, cerulean = 195;
    const distO = Math.min(Math.abs(h - orange), 360 - Math.abs(h - orange));
    const distC = Math.min(Math.abs(h - cerulean), 360 - Math.abs(h - cerulean));
    if (Math.min(distO, distC) > 45) newH = (h + 180) % 360;

    const c = newV * s;
    const chroma_x = c * (1 - Math.abs(((newH / 60) % 2) - 1));
    const m = newV - c;

    let rr, gg, bb;
    if (newH < 60) rr = c, gg = chroma_x, bb = 0;
    else if (newH < 120) rr = chroma_x, gg = c, bb = 0;
    else if (newH < 180) rr = 0, gg = c, bb = chroma_x;
    else if (newH < 240) rr = 0, gg = chroma_x, bb = c;
    else if (newH < 300) rr = chroma_x, gg = 0, bb = c;
    else rr = c, gg = 0, bb = chroma_x;

    this.bitmap.data[idx]   = Math.min(255, (rr + m) * 255);
    this.bitmap.data[idx+1] = Math.min(255, (gg + m) * 255);
    this.bitmap.data[idx+2] = Math.min(255, (bb + m) * 255);
  });

  // === DARKNESS ANALYSIS (EXCLUDE bottom 80px always) ===
  let darkCount = 0;
  const total = width * protectedHeight; // only count protected area

  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    // y is guaranteed < protectedHeight because of scan bounds, but keep explicit check safe
    if (y >= protectedHeight) return;

    const lum = Math.max(
      this.bitmap.data[idx],
      this.bitmap.data[idx+1],
      this.bitmap.data[idx+2]
    );
    if (lum <= darkThreshold) darkCount++;
  });

  const pctDark = darkCount / total;

  // === EARLY EXIT (if not dark enough) ===
  if (pctDark < darknessTrigger) return image;

  // === MONOCHROME ANALYSIS (EXCLUDE bottom 80px) ===
  let monoCount = 0;
  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    if (y >= protectedHeight) return;

    const r = this.bitmap.data[idx]   / 255;
    const g = this.bitmap.data[idx+1] / 255;
    const b = this.bitmap.data[idx+2] / 255;

    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const delta = max - min;

    const s = max === 0 ? 0 : delta / max;

    // Threshold: tweakable
    if (s < 0.35) monoCount++;
  });

  const pctMono = monoCount / total;

  // === MONO EARLY EXIT: if image is essentially grayscale in protected area, skip brighten ===
  if (pctMono >= 0.75) {
    return image;
  }

  // === ADAPTIVE EXPOSURE CALC ===
  const excess = Math.min(1, (pctDark - darknessTrigger) / (1 - darknessTrigger));
  const exposureStops = minStops + Math.pow(excess, power) * (maxStops - minStops);
  const exposureFactor = Math.pow(2, exposureStops);

  // === EXPOSURE PASS (apply to protected area only; leave bottom tag untouched) ===
  image.scan(0, 0, width, protectedHeight, function (x, y, idx) {
    if (y >= protectedHeight) return;

    let r = this.bitmap.data[idx];
    let g = this.bitmap.data[idx + 1];
    let b = this.bitmap.data[idx + 2];

    const maxv = Math.max(r, g, b);
    if (maxv < 8) return;

    r *= exposureFactor;
    g *= exposureFactor;
    b *= exposureFactor;

    if (gamma !== 1.0) {
      r = 255 * Math.pow(Math.min(r/255,1), gamma);
      g = 255 * Math.pow(Math.min(g/255,1), gamma);
      b = 255 * Math.pow(Math.min(b/255,1), gamma);
    }

    this.bitmap.data[idx]   = Math.min(255, r);
    this.bitmap.data[idx+1] = Math.min(255, g);
    this.bitmap.data[idx+2] = Math.min(255, b);
  });

  return image;
}




// Main enchantment application function
async function applyEnchantment(image, enchantmentName, isExclusive = false) {
  const enchantment = ENCHANTMENTS[enchantmentName];
  if (!enchantment) return image;

  let processedImage = image.clone();

  // Apply all the enchantment effects (these only affect the top area if not exclusive)
  for (const effect of enchantment.effects) {
    switch (effect) {
      case 'fisheye':
        processedImage = await applyFisheye(processedImage, isExclusive);
        break;
      case 'magenta_overlay':
        processedImage = await applyMagentaOverlay(processedImage, isExclusive);
        break;
      case 'golden_tint':
        processedImage = await applyGoldenTint(processedImage, isExclusive);
        break;
      case 'bloom_glow':
        processedImage = await applyBloomGlow(processedImage, isExclusive);
        break;
      case 'infernal_hue_shift':
        processedImage = await applyInfernalHueShift(processedImage, isExclusive);
        break;
      case 'flame_distort':
        processedImage = await applyFlameDistort(processedImage, isExclusive);
        break;
      case 'yellow_sparks':
        processedImage = await applyYellowSparks(processedImage, isExclusive);
        break;
      case 'rainbow_shift':
        processedImage = await applyRainbowShift(processedImage, isExclusive);
        break;
      case 'sparkle_overlay':
        processedImage = await applySparkleOverlay(processedImage, isExclusive);
        break;
      case 'deep_fry':
        processedImage = await applyDeepFry(processedImage, isExclusive);
        break;
      case 'contrast_boost':
        processedImage = await applyContrastBoost(processedImage, isExclusive);
        break;
      case 'sharpen_edges':
        processedImage = await applySharpenEdges(processedImage, isExclusive);
        break;
      case 'hologram_shift':
        processedImage = await applyHologramShift(processedImage, isExclusive);
        break;
      case 'prism_effect':
        processedImage = await applyPrismEffect(processedImage, isExclusive);
        break;
      case 'invert_colors':
        processedImage = await applyInvertColors(processedImage, isExclusive);
        break;
      case 'dreamy_blur':
        processedImage = await applyDreamyBlur(processedImage, isExclusive);
        break;
      case 'soft_glow':
        processedImage = await applySoftGlow(processedImage, isExclusive);
        break;
      case 'pastel_shift':
        processedImage = await applyPastelShift(processedImage, isExclusive);
        break;
    }
  }

  // Apply the enchanted name tag effect (purple-ish hue shift)
  // Skip for exclusive cards since they don't have the standard name tag area
  if (!isExclusive) {
    processedImage = await applyEnchantedNameTag(processedImage);
  }

  return processedImage;
}

const SAT_MULTIPLIERS = [0, 0.3, 0.6, 1.0, 1.2, 1.5, 3.0, , , , 10];

function paintLayer(layer, settings, rows = layer.raw.height, flip = false) {
  if (!settings) return layer;
  const satMult   = SAT_MULTIPLIERS[settings.saturation] ?? 1.0;
  const brightness = settings.brightness ?? 1.0;
  const hueShift  = settings.hue        ?? 0;
  const inverted  = settings.inverted   ?? false;

  const hasPaint = inverted || hueShift !== 0 || satMult !== 1 || brightness !== 1;
  if (!hasPaint && !flip) return layer;

  const px = Buffer.from(layer.input);
  const width = layer.raw.width;
  if (flip) {
    // One 32-bit unit per pixel, including alpha. Leave the nameplate untouched.
    const pixels = new Uint32Array(px.buffer, px.byteOffset, width * rows);
    for (let y = 0; y < rows; y++) pixels.subarray(y * width, (y + 1) * width).reverse();
  }
  const len = hasPaint ? width * rows * 4 : 0;

  // Inline HSL helper — avoids per-call function overhead inside tight loop
  const hue2rgb = (p, q, t) => {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  };

  for (let i = 0; i < len; i += 4) {
    // Skip fully transparent pixels
    if (px[i + 3] === 0) continue;

    let r = px[i]     / 255;
    let g = px[i + 1] / 255;
    let b = px[i + 2] / 255;

    // ── Invert (RGB only, preserve alpha) ─────────────────────────────────
    if (inverted) { r = 1 - r; g = 1 - g; b = 1 - b; }

    // ── RGB → HSL ─────────────────────────────────────────────────────────
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s;
    const l = (max + min) / 2;

    if (max === min) {
      h = s = 0;
    } else {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        default: h = ((r - g) / d + 4) / 6; break;
      }
    }

    // ── Hue shift (standard HSL wheel — matches Photoshop) ────────────────
    if (hueShift !== 0) {
      h = (((h * 360 + hueShift) % 360) + 360) % 360 / 360;
    }

    // ── Saturation ────────────────────────────────────────────────────────
    const sAdj = satMult !== 1.0 ? Math.min(1, s * satMult) : s;

    // ── HSL → RGB ─────────────────────────────────────────────────────────
    let r2, g2, b2;
    if (sAdj === 0) {
      r2 = g2 = b2 = l;
    } else {
      const q = l < 0.5 ? l * (1 + sAdj) : l + sAdj - l * sAdj;
      const p = 2 * l - q;
      r2 = hue2rgb(p, q, h + 1 / 3);
      g2 = hue2rgb(p, q, h);
      b2 = hue2rgb(p, q, h - 1 / 3);
    }

    // ── Brightness ────────────────────────────────────────────────────────
    if (brightness !== 1.0) {
      r2 = Math.min(1, r2 * brightness);
      g2 = Math.min(1, g2 * brightness);
      b2 = Math.min(1, b2 * brightness);
    }

    px[i]     = Math.round(r2 * 255);
    px[i + 1] = Math.round(g2 * 255);
    px[i + 2] = Math.round(b2 * 255);
    // alpha unchanged
  }

  return { input: px, raw: layer.raw };
}

const PROTECTED_BOTTOM_PX = 80;
