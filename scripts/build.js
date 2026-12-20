import { cp, mkdir, readdir, rm, stat } from 'node:fs/promises'
import { photos } from '../js/content.js'

const assets = [
  'index.html', 'css', 'js', 'fonts', 'audio/ambient-theme.mp3',
  'images/holes.svg', 'images/favicon.svg', ...photos.map(photo => photo.src),
]

export async function build() {
  const destination = new URL('../dist/', import.meta.url)
  await rm(destination, { recursive: true, force: true })
  await mkdir(destination)
  for (const asset of assets) {
    await cp(new URL('../' + asset, import.meta.url), new URL(asset, destination), { recursive: true })
  }
  const files = await readdir(destination, { recursive: true })
  let bytes = 0
  for (const file of files) {
    const info = await stat(new URL(file.replaceAll('\\', '/'), destination))
    if (info.isFile()) bytes += info.size
  }
  process.stdout.write(`dist/ · ${Math.ceil(bytes / 1024)} KiB\n`)
  return destination
}

if (import.meta.main) await build()
