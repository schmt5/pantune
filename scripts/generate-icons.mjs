// Draws Pantune's icon — the top view of a handpan with an in-tune ding — as SVG and PNG.
// No dependencies: shapes are rasterised with 4×4 supersampling and written as PNG with zlib.
// Run with `npm run icons`; the files land in public/.
import { writeFileSync } from 'node:fs'
import { deflateSync } from 'node:zlib'

const COLORS = {
  background: '#245c63',
  shell: '#f2f2ef',
  shellEdge: '#d9d8d3',
  field: '#c9d3d2',
  ding: '#4ba36a',
}

/** Up to 48 px, eight pale fields blur into the shell: fewer, larger and darker ones stay visible. */
function smallShapes() {
  const center = 256
  const count = 6
  const list = [{ kind: 'ellipse', cx: center, cy: center, rx: 216, ry: 216, angle: 0, color: COLORS.shell }]
  for (let k = 0; k < count; k++) {
    const angle = (k * 360) / count
    const radians = (angle * Math.PI) / 180
    list.push({
      kind: 'ellipse',
      cx: center + 142 * Math.sin(radians),
      cy: center + 142 * Math.cos(radians),
      rx: 38,
      ry: 46,
      angle: -angle,
      color: COLORS.background,
    })
  }
  list.push({ kind: 'ellipse', cx: center, cy: center, rx: 62, ry: 62, angle: 0, color: COLORS.ding })
  return list
}

/** Geometry on a 512 × 512 canvas, matching the diagram in the app. */
function shapes({ inset, small = false }) {
  if (small) return smallShapes()
  const center = 256
  const shell = 176 * inset
  const ring = 121 * inset
  const list = [{ kind: 'ellipse', cx: center, cy: center, rx: shell, ry: shell, angle: 0, color: COLORS.shell }]
  list.push({ kind: 'ring', cx: center, cy: center, r: shell, width: 6 * inset, color: COLORS.shellEdge })
  const count = 8
  for (let k = 0; k < count; k++) {
    const side = k % 2 === 1 ? 1 : -1
    const angle = k === 0 ? 0 : side * Math.ceil(k / 2) * (360 / count)
    const radians = (angle * Math.PI) / 180
    const size = 1 - (0.28 * k) / (count - 1)
    list.push({
      kind: 'ellipse',
      cx: center + ring * Math.sin(radians),
      cy: center + ring * Math.cos(radians),
      rx: 31 * size * inset,
      ry: 38 * size * inset,
      angle: -angle,
      color: COLORS.field,
    })
  }
  list.push({ kind: 'ellipse', cx: center, cy: center, rx: 52 * inset, ry: 52 * inset, angle: 0, color: COLORS.ding })
  return list
}

function svg({ rounded, inset, small }) {
  const radius = rounded ? 112 : 0
  const body = shapes({ inset, small })
    .map((s) =>
      s.kind === 'ring'
        ? `<circle cx="${s.cx}" cy="${s.cy}" r="${s.r - s.width / 2}" fill="none" stroke="${s.color}" stroke-width="${s.width}"/>`
        : `<ellipse cx="${s.cx.toFixed(2)}" cy="${s.cy.toFixed(2)}" rx="${s.rx.toFixed(2)}" ry="${s.ry.toFixed(2)}" transform="rotate(${s.angle} ${s.cx.toFixed(2)} ${s.cy.toFixed(2)})" fill="${s.color}"/>`,
    )
    .join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="${radius}" fill="${COLORS.background}"/>${body}</svg>\n`
}

function hex(color) {
  return [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16))
}

function inside(shape, x, y) {
  if (shape.kind === 'ring') {
    const d = Math.hypot(x - shape.cx, y - shape.cy)
    return d <= shape.r && d >= shape.r - shape.width
  }
  const a = (-shape.angle * Math.PI) / 180
  const dx = x - shape.cx
  const dy = y - shape.cy
  const u = dx * Math.cos(a) - dy * Math.sin(a)
  const v = dx * Math.sin(a) + dy * Math.cos(a)
  return (u / shape.rx) ** 2 + (v / shape.ry) ** 2 <= 1
}

function insideRoundedSquare(x, y, radius) {
  if (radius === 0) return true
  const cx = Math.min(Math.max(x, radius), 512 - radius)
  const cy = Math.min(Math.max(y, radius), 512 - radius)
  return Math.hypot(x - cx, y - cy) <= radius
}

function rasterise(size, { rounded, inset, small }) {
  const list = shapes({ inset, small }).map((s) => ({ ...s, rgb: hex(s.color) }))
  const background = hex(COLORS.background)
  const radius = rounded ? 112 : 0
  const scale = 512 / size
  const samples = 4
  const pixels = Buffer.alloc(size * (size * 4 + 1))
  for (let py = 0; py < size; py++) {
    const row = py * (size * 4 + 1)
    pixels[row] = 0 // PNG filter: none
    for (let px = 0; px < size; px++) {
      let r = 0
      let g = 0
      let b = 0
      let alpha = 0
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const x = (px + (sx + 0.5) / samples) * scale
          const y = (py + (sy + 0.5) / samples) * scale
          if (!insideRoundedSquare(x, y, radius)) continue
          let color = background
          for (const shape of list) if (inside(shape, x, y)) color = shape.rgb
          r += color[0]
          g += color[1]
          b += color[2]
          alpha += 1
        }
      }
      const offset = row + 1 + px * 4
      const n = samples * samples
      pixels[offset] = alpha ? Math.round(r / alpha) : 0
      pixels[offset + 1] = alpha ? Math.round(g / alpha) : 0
      pixels[offset + 2] = alpha ? Math.round(b / alpha) : 0
      pixels[offset + 3] = Math.round((alpha / n) * 255)
    }
  }
  return png(size, pixels)
}

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  return c >>> 0
})

function crc32(buffer) {
  let c = 0xffffffff
  for (const byte of buffer) c = CRC_TABLE[(c ^ byte) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}

function png(size, pixels) {
  const header = Buffer.alloc(13)
  header.writeUInt32BE(size, 0)
  header.writeUInt32BE(size, 4)
  header[8] = 8 // bit depth
  header[9] = 6 // RGBA
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(pixels, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/** An .ico file holding one PNG per size. */
function ico(sizes, options) {
  const images = sizes.map((size) => rasterise(size, options))
  const header = Buffer.alloc(6 + 16 * sizes.length)
  header.writeUInt16LE(1, 2) // type: icon
  header.writeUInt16LE(sizes.length, 4)
  let offset = header.length
  images.forEach((image, i) => {
    const entry = 6 + 16 * i
    header[entry] = sizes[i]
    header[entry + 1] = sizes[i]
    header.writeUInt16LE(1, entry + 4) // colour planes
    header.writeUInt16LE(32, entry + 6) // bits per pixel
    header.writeUInt32LE(image.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += image.length
  })
  return Buffer.concat([header, ...images])
}

const out = new URL('../public/', import.meta.url)
// Browser tab and the logo in the app header; the .ico is for browsers without SVG favicons.
writeFileSync(new URL('favicon.svg', out), svg({ rounded: true, inset: 1, small: true }))
writeFileSync(new URL('favicon.ico', out), ico([16, 32, 48], { rounded: true, inset: 1, small: true }))
writeFileSync(new URL('pwa-192.png', out), rasterise(192, { rounded: true, inset: 1 }))
writeFileSync(new URL('pwa-512.png', out), rasterise(512, { rounded: true, inset: 1 }))
// Maskable icons are cropped to a circle or squircle by the platform: full bleed, content inset.
writeFileSync(new URL('maskable-512.png', out), rasterise(512, { rounded: false, inset: 0.9 }))
// iOS rounds the corners itself and shows transparency as black.
writeFileSync(new URL('apple-touch-icon.png', out), rasterise(180, { rounded: false, inset: 1 }))
console.log('Icons written to public/')
