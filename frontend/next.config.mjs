import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const legacyAudio = new URL('./public/audio/', import.meta.url)
let legacyFiles = []
try {
  legacyFiles = readdirSync(legacyAudio)
} catch (error) {
  if (error.code !== 'ENOENT') throw error
}
if (legacyFiles.some((name) => name !== '.gitkeep')) {
  throw new Error('Move public/audio outside frontend/public before starting the kiosk. See docs/audio-upgrade.md.')
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
}

export default nextConfig
