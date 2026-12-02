import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Database } from "bun:sqlite";
import { drizzle } from "drizzle-orm/bun-sqlite";
import { migrate } from "drizzle-orm/bun-sqlite/migrator";
import * as schema from "./schema.js";

/**
 * Where the SQLite file lives. Inside Docker this points at a mounted volume
 * (`/app/data/boostify.db`); locally it defaults to `./data/boostify.db`.
 */
export const databasePath =
  process.env["DATABASE_PATH"]?.trim() ||
  path.resolve(process.cwd(), "data", "boostify.db");

fs.mkdirSync(path.dirname(databasePath), { recursive: true });

export const sqlite = new Database(databasePath, { create: true });

// WAL keeps reads from blocking writes (the bot reads while a boost is being
// written), and foreign keys are required for the cascade deletes below.
sqlite.exec("PRAGMA journal_mode = WAL;");
sqlite.exec("PRAGMA foreign_keys = ON;");

export const db = drizzle(sqlite, { schema });

// Apply pending migrations on boot. This replaces the previous database
// startup step and is a no-op when the schema is already up to date.
const migrationsFolder = fileURLToPath(
  new URL("../../drizzle", import.meta.url),
);

migrate(db, { migrationsFolder });

export { schema };
