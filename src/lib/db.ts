import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const dataDir = process.env.DATA_DIR ?? path.join(process.cwd(), "data");
if (!fs.existsSync(/* turbopackIgnore: true */ dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = path.join(dataDir, "compras-gatil.db");

declare global {
  var __db: Database.Database | undefined;
}

const db = global.__db ?? new Database(dbPath, { timeout: 5000 });
if (process.env.NODE_ENV !== "production") {
  global.__db = db;
}

db.pragma("busy_timeout = 5000");
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS solicitudes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    material TEXT NOT NULL,
    cantidad TEXT NOT NULL,
    solicitante TEXT,
    observacion TEXT,
    resuelto INTEGER NOT NULL DEFAULT 0,
    createdAt TEXT NOT NULL DEFAULT (datetime('now')),
    resolvedAt TEXT
  );
`);

export type Solicitud = {
  id: number;
  material: string;
  cantidad: string;
  solicitante: string | null;
  observacion: string | null;
  resuelto: number;
  createdAt: string;
  resolvedAt: string | null;
};

export default db;
