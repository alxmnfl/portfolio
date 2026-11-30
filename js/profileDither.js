// ---------- Hero portrait: fine black & white dither effect ----------
// Redraws the photo in a canvas with Floyd–Steinberg error diffusion on a few gray
// levels, sized to the screen's real pixels so the grain stays crisp and detailed.
// The photo is a transparent cut-out: transparent pixels stay page background.
(() => {
  const portrait = document.querySelector("img[data-dither]");
  if (!portrait) return;

  const CELL_CSS = 1.25; // dither cell size in CSS px (smaller = more detail)
  const LEVELS = [0.04, 0.36, 0.66, 0.93]; // gray levels the image is reduced to
  const SHARPEN = 0.7; // unsharp-mask amount, brings out hair and face detail
  const BACKGROUND_ALPHA = 220; // pixels less opaque than this are treated as background
  const clamp01 = (value) => Math.min(1, Math.max(0, value));

  // Step 1: scale the photo down to one pixel per dither cell and read its pixels.
  // Returns luminance (0-1) and a background mask for every cell.
  function readPixels(img, width, height) {
    const source = document.createElement("canvas");
    source.width = width;
    source.height = height;
    const sourceCtx = source.getContext("2d", { willReadFrequently: true });
    sourceCtx.imageSmoothingQuality = "high";
    sourceCtx.drawImage(img, 0, 0, width, height);
    const rgba = sourceCtx.getImageData(0, 0, width, height).data; // throws if the image is cross-origin / file://

    const count = width * height;
    const luminance = new Float32Array(count);
    const isBackground = new Uint8Array(count);
    for (let i = 0; i < count; i++) {
      const r = rgba[i * 4];
      const g = rgba[i * 4 + 1];
      const b = rgba[i * 4 + 2];
      const alpha = rgba[i * 4 + 3];
      luminance[i] = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      isBackground[i] = alpha < BACKGROUND_ALPHA ? 1 : 0; // transparent + the light fringe of the cut-out
    }
    return { luminance, isBackground };
  }

  // Step 2: unsharp mask (3x3 box blur) + tone curve.
  function sharpen(luminance, width, height) {
    const result = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        let sum = 0;
        let neighbours = 0;
        for (let dy = -1; dy <= 1; dy++) {
          const ny = y + dy;
          if (ny < 0 || ny >= height) continue;
          for (let dx = -1; dx <= 1; dx++) {
            const nx = x + dx;
            if (nx < 0 || nx >= width) continue;
            sum += luminance[ny * width + nx];
            neighbours++;
          }
        }
        const i = y * width + x;
        const sharp = luminance[i] + SHARPEN * (luminance[i] - sum / neighbours);
        const lifted = Math.pow(clamp01(sharp), 0.8); // open up the shadows a bit
        result[i] = clamp01((lifted - 0.5) * 1.15 + 0.5); // a little extra contrast
      }
    }
    return result;
  }

  function nearestLevel(value) {
    let nearest = LEVELS[0];
    for (const level of LEVELS) {
      if (Math.abs(level - value) < Math.abs(nearest - value)) nearest = level;
    }
    return nearest;
  }

  // Step 3: Floyd–Steinberg error diffusion onto LEVELS (skips background pixels).
  // Note: changes `values` in place while spreading the error to the neighbours.
  function dither(values, isBackground, width, height) {
    const result = new Float32Array(width * height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (isBackground[i]) continue;
        const original = values[i];
        result[i] = nearestLevel(original);
        const error = original - result[i];
        if (x + 1 < width) values[i + 1] += (error * 7) / 16;
        if (y + 1 < height) {
          if (x > 0) values[i + width - 1] += (error * 3) / 16;
          values[i + width] += (error * 5) / 16;
          if (x + 1 < width) values[i + width + 1] += error / 16;
        }
      }
    }
    return result;
  }

  // Step 4: paint each cell as a cellPx × cellPx block of device pixels.
  function paint(canvas, grays, isBackground, width, height, cellPx) {
    canvas.width = width * cellPx;
    canvas.height = height * cellPx;
    const ctx = canvas.getContext("2d");
    const image = ctx.createImageData(canvas.width, canvas.height);
    const data = image.data;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const i = y * width + x;
        if (isBackground[i]) continue;
        const gray = Math.round(grays[i] * 235);
        for (let cy = 0; cy < cellPx; cy++) {
          let offset = ((y * cellPx + cy) * canvas.width + x * cellPx) * 4;
          for (let cx = 0; cx < cellPx; cx++, offset += 4) {
            data[offset] = data[offset + 1] = data[offset + 2] = gray;
            data[offset + 3] = 255;
          }
        }
      }
    }
    ctx.putImageData(image, 0, 0);
  }

  function render(img, canvas) {
    const dpr = window.devicePixelRatio || 1;
    const cssWidth = img.parentElement.clientWidth;
    if (!cssWidth) return;

    const cellPx = Math.max(1, Math.round(CELL_CSS * dpr)); // device px per cell
    const width = Math.round((cssWidth * dpr) / cellPx);
    const height = Math.round((width * img.naturalHeight) / img.naturalWidth);

    const { luminance, isBackground } = readPixels(img, width, height);
    const values = sharpen(luminance, width, height);
    const grays = dither(values, isBackground, width, height);
    paint(canvas, grays, isBackground, width, height, cellPx);
  }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("role", "img");
  canvas.setAttribute("aria-label", portrait.alt);

  function run() {
    try {
      render(portrait, canvas);
      if (!canvas.isConnected) {
        portrait.after(canvas);
        portrait.hidden = true; // kept in the DOM as the source for re-renders
      }
    } catch {
      // canvas is tainted (e.g. opened via file://): keep the grayscale <img> fallback
    }
  }

  if (portrait.complete && portrait.naturalWidth) run();
  else portrait.addEventListener("load", run, { once: true });

  // Re-render after resizing stops, so the grain matches the new size.
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(run, 150);
  });
})();
