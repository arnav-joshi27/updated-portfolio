import fs from 'node:fs'
import path from 'node:path'
 
const root = process.cwd()
const dist = path.join(root, 'dist')
const base = '/updated-portfolio/'
const required = [
  'index.html',
  'images/Base_image_desktop.png',
  'images/Reveal_image_desktop.png',
]

function fail(message) {
  console.error(`\n[deployment check failed] ${message}`)
  process.exitCode = 1
}

if (!fs.existsSync(dist)) {
  fail('The dist directory does not exist. Run npm run build first.')
  process.exit()
}

for (const rel of required) {
  const file = path.join(dist, rel)
  if (!fs.existsSync(file) || !fs.statSync(file).isFile() || fs.statSync(file).size === 0) {
    fail(`Required build output is missing or empty: dist/${rel}`)
  }
}

const framesDir = path.join(dist, 'images', 'edge-ai-sequence')
if (!fs.existsSync(framesDir)) {
  fail('The hardware animation frame directory is missing: dist/images/edge-ai-sequence')
} else {
  const frames = fs.readdirSync(framesDir)
    .filter(name => /^ezgif-frame-\d{3}\.jpg$/i.test(name))
  const missing = Array.from({ length: 238 }, (_, i) =>
    `ezgif-frame-${String(i + 1).padStart(3, '0')}.jpg`
  ).filter(name => !frames.includes(name))

  if (frames.length !== 238 || missing.length) {
    fail(`Expected exactly 238 numbered JPG frames; found ${frames.length}. Missing: ${missing.slice(0, 8).join(', ') || 'none'}`)
  } else {
    console.log('[ok] All 238 hardware animation frames are present.')
  }
}

const htmlPath = path.join(dist, 'index.html')
if (fs.existsSync(htmlPath)) {
  const html = fs.readFileSync(htmlPath, 'utf8')
  if (!html.includes(`${base}assets/`)) {
    fail(`Built index.html does not reference Vite assets under ${base}assets/. Check vite.config.js base.`)
  } else {
    console.log('[ok] Built HTML uses the GitHub Pages repository base path.')
  }
}

const assetFiles = []
const walk = dir => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(?:js|css)$/i.test(entry.name)) assetFiles.push(full)
  }
}
if (fs.existsSync(path.join(dist, 'assets'))) walk(path.join(dist, 'assets'))

const bundles = assetFiles.map(file => fs.readFileSync(file, 'utf8')).join('\n')
for (const name of ['Base_image_desktop.png', 'Reveal_image_desktop.png', 'edge-ai-sequence']) {
  if (!bundles.includes(`${base}images/${name}`)) {
    fail(`Compiled JS/CSS does not contain the expected base-prefixed image path for ${name}.`)
  } else {
    console.log(`[ok] Compiled assets contain ${base}images/${name}...`)
  }
}

if (process.exitCode) {
  console.error('\nDo not deploy this build until all checks pass.')
} else {
  console.log('\n[success] Production asset verification passed. The dist folder is ready for deployment.')
}
