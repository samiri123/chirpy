import { db } from "../index.js";
import { chirps, NewChirp } from "../schema.js";

export async function createChirp(newChirp: NewChirp) {
  const [chirp] = await db
    .insert(chirps)
    .values({ body: newChirp.body, userId: newChirp.userId })
    .returning();
  return chirp;
}
