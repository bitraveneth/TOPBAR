import { isBuiltin } from 'node:module'
import { defineConfig } from 'tsdown'

const external = [
  '@prisma/client',
  '@prisma/composer',
  '@prisma/composer-prisma-cloud',
  'arktype',
  'geoip-lite',
  'sharp',
]

function shouldBundle(id: string) {
  if (isBuiltin(id) || id.startsWith('node:') || id.startsWith('bun:')) return false
  return !external.some((name) => id === name || id.startsWith(`${name}/`))
}

export default defineConfig({
  entry: { server: 'server/compute.ts' },
  platform: 'node',
  target: 'node22.18',
  format: 'esm',
  clean: false,
  hash: false,
  outputOptions: {
    codeSplitting: false,
  },
  deps: {
    onlyBundle: false,
    alwaysBundle: shouldBundle,
  },
})
