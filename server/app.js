/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import path from 'node:path'
import express from 'express'
import prisma from './db.js'
import { adminRouter } from './admin.js'
import { readDocuments } from './cms.js'
import { verifyCode } from './verifyService.js'
import { clientIp } from './request.js'

function asyncRoute(handler) {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next)
  }
}

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  if (process.env.SERVE_WEB === '1') {
    app.set('trust proxy', 1)
  }

  app.get('/api/health', asyncRoute(async (_req, res) => {
    await prisma.$queryRaw`SELECT 1`
    res.json({ ok: true })
  }))

  app.get('/api/cms', asyncRoute(async (_req, res) => {
    res.json({ documents: await readDocuments() })
  }))

  app.post('/api/verify', express.json({ limit: '8kb' }), asyncRoute(async (req, res) => {
    const outcome = await verifyCode(req.body?.code ?? '', {
      ip: clientIp(req),
      userAgent: req.headers['user-agent'] || '',
    })
    res.status(outcome.statusCode).json(outcome.body)
  }))

  app.use('/api/admin', adminRouter())

  if (process.env.SERVE_WEB === '1') {
    const webRoot = process.env.WEB_ROOT || process.cwd()
    app.use('/uploads', express.static(path.join(process.cwd(), 'public', 'uploads')))
    app.use(express.static(webRoot, { index: false }))
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next()
        return
      }
      if (req.path === '/api' || req.path.startsWith('/api/')) {
        next()
        return
      }
      res.sendFile(path.join(webRoot, 'index.html'), (error) => {
        if (error) next(error)
      })
    })
  }

  app.use((error, _req, res, _next) => {
    if (error?.type === 'entity.too.large') {
      res.status(413).json({ error: 'That file is too large.' })
      return
    }
    if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
      res.status(400).json({ error: 'Invalid request.' })
      return
    }
    console.error(error?.message || error)
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong.' })
  })

  return app
}
