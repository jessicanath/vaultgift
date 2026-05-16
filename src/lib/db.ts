// src/lib/db.ts — PostgreSQL connection pool (singleton)

import { Pool } from "pg";

declare global {
  // eslint-disable-next-line no-var
  var _pgPool: Pool | undefined;
}

function createPool(): Pool {
  const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
  });
  pool.on("error", (err) => {
    console.error("[db] unexpected pool error", err);
  });
  return pool;
}

// Reuse pool across hot-reloads in development
export const db: Pool =
  process.env.NODE_ENV === "production"
    ? createPool()
    : (global._pgPool ??= createPool());
