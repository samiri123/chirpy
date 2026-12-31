import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, User, users } from "../schema.js";

export async function createUser(user: NewUser): Promise<User> {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return {
    id: result.id,
    createdAt: result.createdAt,
    updatedAt: result.updatedAt,
    email: result.email
  };
}

export async function resetUserTable() {
  await db.delete(users);
}

export async function getUserByEmail(email: string) {
  const raws = await db.select().from(users).where(eq(users.email, email));
  if (raws.length === 0) {
    return;
  }
  return raws[0];
}