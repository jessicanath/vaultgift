// src/server/services/scheduler.service.ts

import { db } from "@/lib/db";

export async function processUnlocks(): Promise<{ processed: number; errors: string[] }> {
  const { rows } = await db.query(
    `UPDATE gifts SET status = 'unlocked', updated_at = NOW()
     WHERE status = 'funded' AND unlock_at <= NOW()
     RETURNING id`
  );

  for (const row of rows) {
    console.log(`[scheduler] gift ${row.id} unlocked`);
  }

  return { processed: rows.length, errors: [] };
}

export async function processExpirations(): Promise<{ expired: number }> {
  const { rowCount } = await db.query(
    `UPDATE gifts SET status = 'expired', updated_at = NOW()
     WHERE status IN ('funded', 'unlocked') AND expires_at <= NOW()`
  );
  return { expired: rowCount ?? 0 };
}
