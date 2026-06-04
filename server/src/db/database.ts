import { Database } from 'node-sqlite3-wasm';
import path from 'path';
import fs from 'fs';

const DB_DIR = path.join(__dirname, '..', '..', 'data');
const DB_PATH = path.join(DB_DIR, 'mini-pos.db');

// Ensure data directory exists
if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR, { recursive: true });
}

const _db = new Database(DB_PATH);

/** Typed wrapper — casts query results to caller-provided generic type. */
export const db = {
  exec: (sql: string) => _db.exec(sql),
  run: (sql: string, params?: unknown[]) => _db.run(sql, params as Parameters<typeof _db.run>[1]),
  get: <T>(sql: string, params?: unknown[]): T | undefined =>
    (_db.get(sql, params as Parameters<typeof _db.get>[1]) ?? undefined) as T | undefined,
  all: <T>(sql: string, params?: unknown[]): T[] =>
    _db.all(sql, params as Parameters<typeof _db.all>[1]) as unknown as T[],
};

export function initializeDatabase(): void {
  _db.exec(`
    CREATE TABLE IF NOT EXISTS categories (
      id        INTEGER PRIMARY KEY AUTOINCREMENT,
      name      TEXT    NOT NULL UNIQUE,
      created_at TEXT   NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS products (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      name        TEXT    NOT NULL,
      price       INTEGER NOT NULL,
      stock       INTEGER NOT NULL DEFAULT 0,
      category_id INTEGER NOT NULL REFERENCES categories(id),
      sku         TEXT    UNIQUE,
      active      INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sales (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      subtotal    INTEGER NOT NULL,
      iva_amount  INTEGER NOT NULL,
      total       INTEGER NOT NULL,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sale_items (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      sale_id    INTEGER NOT NULL REFERENCES sales(id),
      product_id INTEGER NOT NULL REFERENCES products(id),
      quantity   INTEGER NOT NULL,
      unit_price INTEGER NOT NULL,
      subtotal   INTEGER NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_products_category  ON products(category_id);
    CREATE INDEX IF NOT EXISTS idx_sale_items_sale    ON sale_items(sale_id);
    CREATE INDEX IF NOT EXISTS idx_sale_items_product ON sale_items(product_id);
    CREATE INDEX IF NOT EXISTS idx_sales_created_at   ON sales(created_at);
  `);
}
