import { eq } from "drizzle-orm";
import { db } from "../index.js";
import { NewUser, User, users } from "../schema.js";

export async function createUser(user: NewUser): Promise<User> {
  const [result] = await db
    .insert(users)
    .values(user)
    .onConflictDoNothing()
    .returning();
  return omit(result, ["hashedPassword"]);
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

export async function updateUser(
  userId: string,
  email: string,
  hashedPassword: string,
) : Promise<User>{
  const [user] = await db
    .update(users)
    .set({ email: email, hashedPassword: hashedPassword })
    .where(eq(users.id, userId)).returning();
  return omit(user, ["hashedPassword"]) ?? undefined;
}

function omit<T extends object, K extends keyof T>(obj: T, keys: K[]): Omit<T, K>{
  const result = { ...obj };
  for (const key of keys) {
    delete result[key];
  }
  return result;
}