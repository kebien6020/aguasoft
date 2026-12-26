import { db } from './db.js'

export const listMigrationsStmt = db.prepare<unknown[], {name: string}>(`
SELECT name FROM migrations ORDER BY applied_at
`)

export const insertMigrationStmt = db.prepare<unknown[], []>(`
INSERT INTO migrations (name, applied_at) VALUES (:name, :appliedAt)
`)
