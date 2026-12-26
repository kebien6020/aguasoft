#!/usr/bin/env -S node --import=tsx

import { db } from '../src/db2/db.js'
import { readdirSync, readFileSync } from 'node:fs'
import { argv } from 'node:process'
import { root } from '../src/utils/log.js'
import { insertMigrationStmt, listMigrationsStmt } from '../src/db2/migrate.js'
import minimist from 'minimist'
import { formatIso } from '../src/utils/date.js'

const log = root.child({ name: 'migrate' })

const args = minimist(argv.slice(2), {
  boolean: ['dry-run'],
  alias: {
    'dry-run': 'd',
  },
})

const { 'dry-run': dryRun } = args

log.debug({ args }, 'Parsed command line arguments')

const migrationFiles = readdirSync('./migrations')
  .filter(file => file.endsWith('.sql'))
  .sort()

const appliedMigrations = listMigrationsStmt.all().map(row => row.name)

const pendingMigrations = migrationFiles.filter(file => !appliedMigrations.includes(file))

log.debug({ migrationFiles, appliedMigrations, pendingMigrations }, 'Migrations status')
log.info(pendingMigrations, 'Pending migrations')

for (const migration of pendingMigrations) {
  const sql = readFileSync(`./migrations/${migration}`, 'utf-8')
  if (!dryRun) {
    db.exec(sql)
    const now = formatIso(new Date())
    insertMigrationStmt.run({ name: migration, appliedAt: now })
    log.info('Applied migration: %s', migration)
  } else {
    log.info('dry run: would run migration: %s', migration)
    log.debug('SQL for migration %s:\n%s', migration, sql)
  }
}
