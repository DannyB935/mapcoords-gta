import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const INPUT_PATH = process.argv[2] || path.resolve('map-source/leonida.jpg')
const OUTPUT_DIR = path.resolve('public/maps/tiles')
const TILE_SIZE = 256
const WEBP_QUALITY = 82
const CONCURRENCY = 16

async function runPool(items, concurrency, worker) {
  let index = 0
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++]
      await worker(current)
    }
  })
  await Promise.all(workers)
}

async function generateTiles() {
  if (!fs.existsSync(INPUT_PATH)) {
    console.error(`❌ No se encontró la imagen fuente en: ${INPUT_PATH}`)
    console.error('Uso: node scripts/generate-tiles.mjs [ruta/a/tu-mapa.jpg]')
    process.exit(1)
  }

  const meta = await sharp(INPUT_PATH, { limitInputPixels: false }).metadata()
  const { width, height } = meta
  const maxDim = Math.max(width, height)
  const maxNativeZoom = Math.max(0, Math.ceil(Math.log2(maxDim / TILE_SIZE)))

  console.log(`🗺️  Imagen fuente: ${path.basename(INPUT_PATH)} (${width} × ${height} px)`)
  console.log(`🔍 Niveles de zoom a generar: 0 .. ${maxNativeZoom} (tileSize: ${TILE_SIZE}px)`)

  // Limpiar carpeta anterior de tiles
  fs.rmSync(OUTPUT_DIR, { recursive: true, force: true })
  fs.mkdirSync(OUTPUT_DIR, { recursive: true })

  let totalTiles = 0
  let totalBytes = 0

  for (let z = 0; z <= maxNativeZoom; z++) {
    const scale = Math.pow(2, z - maxNativeZoom)
    const exactW = width * scale
    const exactH = height * scale
    const targetW = Math.max(1, Math.round(exactW))
    const targetH = Math.max(1, Math.round(exactH))
    const cols = Math.ceil(Math.max(targetW, exactW) / TILE_SIZE)
    const rows = Math.ceil(Math.max(targetH, exactH) / TILE_SIZE)
    const canvasW = cols * TILE_SIZE
    const canvasH = rows * TILE_SIZE

    // Redimensionar y rellenar borde derecho/inferior con transparencia hasta múltiplo de 256
    const { data, info } = await sharp(INPUT_PATH, { limitInputPixels: false })
      .resize(targetW, targetH, { kernel: sharp.kernel.lanczos3 })
      .ensureAlpha()
      .extend({
        top: 0,
        left: 0,
        right: canvasW - targetW,
        bottom: canvasH - targetH,
        background: { r: 0, g: 0, b: 0, alpha: 0 },
      })
      .raw()
      .toBuffer({ resolveWithObject: true })

    const tasks = []
    for (let x = 0; x < cols; x++) {
      const colDir = path.join(OUTPUT_DIR, String(z), String(x))
      fs.mkdirSync(colDir, { recursive: true })
      for (let y = 0; y < rows; y++) {
        tasks.push({ x, y, outPath: path.join(colDir, `${y}.webp`) })
      }
    }

    await runPool(tasks, CONCURRENCY, async ({ x, y, outPath }) => {
      const buf = await sharp(data, {
        raw: { width: info.width, height: info.height, channels: info.channels },
      })
        .extract({
          left: x * TILE_SIZE,
          top: y * TILE_SIZE,
          width: TILE_SIZE,
          height: TILE_SIZE,
        })
        .webp({ quality: WEBP_QUALITY, effort: 4 })
        .toBuffer()

      fs.writeFileSync(outPath, buf)
      totalTiles++
      totalBytes += buf.length
    })

    console.log(`  ✓ Zoom ${z}: ${cols}×${rows} = ${cols * rows} tiles (${targetW}×${targetH}px)`)
  }

  const totalMB = (totalBytes / (1024 * 1024)).toFixed(2)
  console.log('')
  console.log(`✅ ¡Listo! ${totalTiles} tiles generados (${totalMB} MB en total) en public/maps/tiles/`)
  console.log('📌 Constantes para src/config/mapConfig.js:')
  console.log(`   MAP_IMAGE_WIDTH = ${width}`)
  console.log(`   MAP_IMAGE_HEIGHT = ${height}`)
  console.log(`   MAP_MAX_NATIVE_ZOOM = ${maxNativeZoom}`)
  process.exit(0)
}

generateTiles().catch((err) => {
  console.error('❌ Error generando tiles:', err)
  process.exit(1)
})
