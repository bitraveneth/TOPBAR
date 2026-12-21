/**
 * Run Prisma ORM 6 against prisma/schema.prisma without loading Prisma 8's
 * prisma.config.ts (Composer deploy config).
 */
import { spawnSync } from 'node:child_process'
import { existsSync, renameSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const config = join(root, 'prisma.config.ts')
const hidden = join(root, 'prisma.config.ts.composer')
const args = process.argv.slice(2)
const env = { ...process.env }
if (!env.DATABASE_URL) {
  env.DATABASE_URL = 'postgresql://postgres:postgres@127.0.0.1:5432/postgres'
}
if (!env.DIRECT_URL) {
  env.DIRECT_URL = env.DATABASE_URL
}
let renamed = false
let code = 1

try {
  if (existsSync(config)) {
    renameSync(config, hidden)
    renamed = true
  }
  const result = spawnSync(
    'npx',
    ['--yes', 'prisma@6.19.3', ...args],
    {
      cwd: root,
      stdio: 'inherit',
      env,
    },
  )
  code = result.status ?? 1
} finally {
  if (renamed && existsSync(hidden)) {
    renameSync(hidden, config)
  }
}

process.exit(code)
