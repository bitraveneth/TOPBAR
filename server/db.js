/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import { PrismaClient } from '@prisma/client'

function getClient() {
  if (!globalThis.__topbarPrisma) {
    globalThis.__topbarPrisma = new PrismaClient()
  }
  return globalThis.__topbarPrisma
}

const prisma = new Proxy(/** @type {import('@prisma/client').PrismaClient} */ ({}), {
  get(_target, property) {
    const client = getClient()
    const value = client[property]
    return typeof value === 'function' ? value.bind(client) : value
  },
})

export default prisma
