import { type } from 'arktype'
import { field, secretString } from '@prisma/composer/arktype'
import { rawHttpContract } from '@prisma/composer/http'
import node from '@prisma/composer/node'
import { compute, rawPostgres } from '@prisma/composer-prisma-cloud'

export default compute({
  name: 'app',
  deps: {
    database: rawPostgres(),
  },
  input: type({
    adminUsername: field(type('string')),
    adminPassword: secretString(),
    sessionSecret: secretString(),
    ipHashSalt: secretString(),
  }),
  expose: {
    http: rawHttpContract,
  },
  build: node({
    module: import.meta.url,
    dir: './dist',
    entry: 'server.mjs',
    dependencies: 'external',
  }),
})
