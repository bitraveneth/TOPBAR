/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { createApp } from './app.js'
import { ensureSuperadmin } from './users.js'

if (!process.env.DATABASE_URL || !process.env.DIRECT_URL) {
  console.error('DATABASE_URL and DIRECT_URL are required.')
  process.exit(1)
}
if (!process.env.ADMIN_USERNAME || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
  console.error('ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET are required.')
  process.exit(1)
}

const app = createApp()
const port = Number(process.env.PORT) || 4000

ensureSuperadmin()
  .then(() => {
    app.listen(port, '0.0.0.0', () => {
      console.log(`Verification API listening on ${port}`)
    })
  })
  .catch((error) => {
    console.error(error?.message || error)
    process.exit(1)
  })
