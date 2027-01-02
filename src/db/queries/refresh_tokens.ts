import { and, eq, gt, isNull } from "drizzle-orm";
import { db } from "../index.js";
import { refreshTokens } from "../schema.js";

export async function createRefreshToken(
  token: string,
  userId: string,
  expiresInMiliSekonds: number,
) {
  const [row] = await db
    .insert(refreshTokens)
    .values({
      token: token,
      userId: userId,
      expiresAt: new Date(Date.now() + expiresInMiliSekonds),
    })
    .returning();
  return row.token;
}

export async function getRefreshToken(token: string) {
  const rows = await db
    .select()
    .from(refreshTokens)
    .where(
      and(
        eq(refreshTokens.token, token),
        isNull(refreshTokens.revokedAt),
        gt(refreshTokens.expiresAt, new Date()),
      ),
    );
  if (rows.length === 0) {
    return;
  }
  return rows[0];
}

export async function revokToken(token: string) {
  const rows = await db
    .update(refreshTokens)
    .set({ revokedAt: new Date() })
    .where(eq(refreshTokens.token, token))
    .returning();
  if (rows.length === 0) {
    return;
  }
  return rows[0];
}
