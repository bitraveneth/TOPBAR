/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import fs from 'node:fs'
import path from 'node:path'
import express from 'express'

export const UPLOADS_ROOT = path.join(process.cwd(), 'public', 'uploads')

export function publicUploadUrl(value) {
  if (typeof value !== 'string') return value
  if (value.startsWith('/api/uploads/')) return value
  if (value.startsWith('/uploads/')) return `/api${value}`
  return value
}

export function rewriteUploadUrls(value) {
  if (typeof value === 'string') return publicUploadUrl(value)
  if (Array.isArray(value)) return value.map(rewriteUploadUrls)
  if (value && typeof value === 'object') {
    const next = {}
    for (const [key, item] of Object.entries(value)) next[key] = rewriteUploadUrls(item)
    return next
  }
  return value
}

export function serveUploads(app) {
  fs.mkdirSync(path.join(UPLOADS_ROOT, 'cms'), { recursive: true })
  const options = {
    index: false,
    fallthrough: false,
    maxAge: '7d',
    setHeaders(res) {
      res.setHeader('Cache-Control', 'public, max-age=604800')
    },
  }
  app.use('/api/uploads', express.static(UPLOADS_ROOT, options))
  app.use('/uploads', express.static(UPLOADS_ROOT, options))
}
