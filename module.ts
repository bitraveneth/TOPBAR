import { appRoot } from '@prisma/composer'
import { publicUrl, rawPostgres, variable } from '@prisma/composer-prisma-cloud'
import app from './service.ts'

export default appRoot('topbar', ({ provision }) => {
  const database = provision(
    rawPostgres({
      name: 'database',
      module: import.meta.url,
      dir: '.',
      migrate: 'DIRECT_URL="$DATABASE_URL" npm run db:deploy',
    }),
    { id: 'database' },
  )

  const adminUsername = provision(variable({ name: 'ADMIN_USERNAME' }))
  const adminPassword = provision(variable.secret({ name: 'ADMIN_PASSWORD' }))
  const sessionSecret = provision(variable.secret({ name: 'ADMIN_SESSION_SECRET' }))
  const ipHashSalt = provision(variable.secret({ name: 'IP_HASH_SALT' }))

  const site = provision(app, {
    deps: { database },
    input: {
      adminUsername,
      adminPassword,
      sessionSecret,
      ipHashSalt,
    },
  })

  provision(
    publicUrl({
      id: 'site',
      url: publicUrl.prismaBuild(),
      target: site.http,
    }),
  )
})
