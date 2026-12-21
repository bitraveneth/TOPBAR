/**
 * TOPBAR
 * Designed and developed by Alex
 * GitHub: https://github.com/bitraveneth
 * Contact: meetalex@protonmail.com
 */
import assert from 'node:assert/strict'
import test from 'node:test'
import { publicUploadUrl, rewriteUploadUrls } from './uploads.js'

test('maps stored upload paths through the API proxy', () => {
  assert.equal(publicUploadUrl('/uploads/cms/photo.webp'), '/api/uploads/cms/photo.webp')
  assert.equal(publicUploadUrl('/api/uploads/cms/photo.webp'), '/api/uploads/cms/photo.webp')
  assert.equal(publicUploadUrl('/images/products/topbar-40000-showcase-home.webp'), '/images/products/topbar-40000-showcase-home.webp')
})

test('rewrites nested CMS image fields without touching other paths', () => {
  const rewritten = rewriteUploadUrls({
    items: [
      {
        slug: 'topbar-nova-pod-device',
        image: '/uploads/cms/main.webp',
        colorVariants: [{ name: 'Black', image: '/uploads/cms/black.webp' }],
      },
    ],
  })
  assert.equal(rewritten.items[0].image, '/api/uploads/cms/main.webp')
  assert.equal(rewritten.items[0].colorVariants[0].image, '/api/uploads/cms/black.webp')
})
