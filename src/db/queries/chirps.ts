import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { chirps, NewChirp } from "../schema.js";

export async function createChirp(newChirp: NewChirp) {
  const [chirp] = await db
    .insert(chirps)
    .values({ body: newChirp.body, userId: newChirp.userId })
    .returning();
  return chirp;
}

export async function getChirps() {
  return await db.select().from(chirps).orderBy(chirps.createdAt);
}

export async function getChirp(chirpId: string) {
  const rows = await db.select().from(chirps).where(eq(chirps.id, chirpId));
  if (rows.length === 0) {
    return;
  }
  return rows[0];
}

export async function deleteChirp(chirpId: string) {
  await db.delete(chirps).where(eq(chirps.id, chirpId));
}