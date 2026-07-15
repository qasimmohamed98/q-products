/** Minimal dependency-free RGBA pixel buffer with a couple of drawing primitives. */
export class PixelBuffer {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.data = Buffer.alloc(width * height * 4);
  }

  setPixel(x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= this.width || y >= this.height) return;
    const i = (y * this.width + x) * 4;
    this.data[i] = r;
    this.data[i + 1] = g;
    this.data[i + 2] = b;
    this.data[i + 3] = a;
  }

  fillGradient(colorA, colorB) {
    const { width, height } = this;
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const t = (x + y) / (width + height);
        const r = Math.round(colorA.r + (colorB.r - colorA.r) * t);
        const g = Math.round(colorA.g + (colorB.g - colorA.g) * t);
        const b = Math.round(colorA.b + (colorB.b - colorA.b) * t);
        this.setPixel(x, y, r, g, b, 255);
      }
    }
  }

  fillSolid(color) {
    for (let y = 0; y < this.height; y++) {
      for (let x = 0; x < this.width; x++) {
        this.setPixel(x, y, color.r, color.g, color.b, color.a ?? 255);
      }
    }
  }
}

function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  let t = lenSq === 0 ? 0 : ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const cx = x1 + t * dx;
  const cy = y1 + t * dy;
  return Math.hypot(px - cx, py - cy);
}

/**
 * Draws the "Q" monogram (ring + diagonal tail) centered at (cx, cy).
 * outerR controls overall glyph size; stays within a circle of radius ~1.3*outerR.
 */
export function drawQGlyph(buffer, cx, cy, outerR, color) {
  drawQGlyphTwoTone(buffer, cx, cy, outerR, color, color);
}

/**
 * Two-tone variant matching the Q Notes app mark: the ring in one color, the
 * diagonal tail in a second (brand accent) color, so the generated favicon/
 * PWA icons match the real product icon instead of a flat monochrome glyph.
 */
export function drawQGlyphTwoTone(buffer, cx, cy, outerR, ringColor, tailColor) {
  const innerR = outerR * 0.58;
  const tailAngle = (40 * Math.PI) / 180;
  const tailStart = outerR * 0.35;
  const tailEnd = outerR * 1.35;
  const tailThickness = (outerR - innerR) * 1.05;

  const x1 = cx + Math.cos(tailAngle) * tailStart;
  const y1 = cy + Math.sin(tailAngle) * tailStart;
  const x2 = cx + Math.cos(tailAngle) * tailEnd;
  const y2 = cy + Math.sin(tailAngle) * tailEnd;

  const minX = Math.floor(cx - outerR * 1.4);
  const maxX = Math.ceil(cx + outerR * 1.4);
  const minY = Math.floor(cy - outerR * 1.4);
  const maxY = Math.ceil(cy + outerR * 1.4);

  for (let y = minY; y <= maxY; y++) {
    for (let x = minX; x <= maxX; x++) {
      const d = Math.hypot(x - cx, y - cy);
      const inRing = d <= outerR && d >= innerR;
      const inTail = distToSegment(x, y, x1, y1, x2, y2) <= tailThickness / 2;
      // Tail drawn on top of the ring where they overlap, same as the source mark.
      if (inTail) {
        buffer.setPixel(x, y, tailColor.r, tailColor.g, tailColor.b, 255);
      } else if (inRing) {
        buffer.setPixel(x, y, ringColor.r, ringColor.g, ringColor.b, 255);
      }
    }
  }
}
