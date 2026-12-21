/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'
import { ensureSuperadmin } from './users.js'
import service from '../service.ts'

const { database } = service.load()
const input = service.input()

process.env.DATABASE_URL = database.url
process.env.DIRECT_URL = database.url
process.env.ADMIN_USERNAME = input.adminUsername
process.env.ADMIN_PASSWORD = input.adminPassword.expose()
process.env.ADMIN_SESSION_SECRET = input.sessionSecret.expose()
process.env.IP_HASH_SALT = input.ipHashSalt.expose()
process.env.NODE_ENV = process.env.NODE_ENV || 'production'
process.env.SERVE_WEB = '1'
process.env.WEB_ROOT = dirname(fileURLToPath(import.meta.url))
process.env.PORT = String(service.port())

mkdirSync(join(process.cwd(), 'public', 'uploads', 'cms'), { recursive: true })

const app = createApp()
const port = service.port()

ensureSuperadmin()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`TOPBAR listening on ${port}`)
    })
  })
  .catch((error) => {
    console.error(error?.message || error)
    process.exit(1)
  })
