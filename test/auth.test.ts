import { describe, it, expect, beforeAll, afterAll } from "vitest";
import {
  checkPasswordHash,
  extractBearerToken,
  hashPassword,
  makeJWT,
  validateJWT,
} from "../src/api/auth.js";
import { NewUser, User } from "../src/db/schema.js";
import { createUser, resetUserTable } from "../src/db/queries/users.js";
import { BadRequestError, UnauthorizedError } from "../src/api/errors.js";

describe("Password Hashing", () => {
  const password1 = "correctPassword123!";
  const password2 = "anotherPassword456!";
  let hash1: string;
  let hash2: string;

  beforeAll(async () => {
    hash1 = await hashPassword(password1);
    hash2 = await hashPassword(password2);
  });

  it("should return true for the correct password", async () => {
    const result = await checkPasswordHash(password1, hash1);
    expect(result).toBe(true);
  });

  it("should return false for the incorrect password", async () => {
    const result = await checkPasswordHash(password2, hash1);
    expect(result).toBe(false);
  });

  it("should not return same hash for different passwords", async () => {
    expect(hash1 === hash2).toBe(false);
  });

  it("should return false for an empty password", async () => {
    const result = await checkPasswordHash("", hash1);
    expect(result).toBe(false);
  });

  it("should return false for an invalid hash", async () => {
    const result = await checkPasswordHash(password1, "invalidhash");
    expect(result).toBe(false);
  });
});

describe("JWT token", async () => {
  const password1 = await hashPassword("correctPassword123!");
  const password2 = await hashPassword("anotherPassword456!");

  const newUser1: NewUser = {
    email: "newUser_1@example.com",
    hashedPassword: password1,
  };

  const newUser2: NewUser = {
    email: "newUser_2@example.com",
    hashedPassword: password2,
  };

  let user1: User;
  let user2: User;

  let user1JWT: string;
  let user2JWT: string;
  beforeAll(async () => {
    //clear user Table
    await resetUserTable();
    //create users
    user1 = await createUser(newUser1);
    user2 = await createUser(newUser2);

    //create jwts for the users
    user1JWT = makeJWT(user1.id as string, 1, "secret1");
    user2JWT = makeJWT(user2.id as string, 1, "secret2");
  });

  it("should return user1 id for the correct jwt token and secret key", () => {
    const result = validateJWT(user1JWT, "secret1");
    expect(result).toBe(user1.id);
  });

  it("should return user2 id for the correct jwt token and secret key", () => {
    const result = validateJWT(user2JWT, "secret2");
    expect(result).toBe(user2.id);
  });

  it("should not return same jwt tokens for different users", async () => {
    expect(user1JWT === user2JWT).toBe(false);
  });

  it("should throw Error for wrong secret", async () => {
    expect(() => validateJWT(user1JWT, "secret")).toThrow(UnauthorizedError);
  });

  it("should throw Error for wrong jwt token", async () => {
    expect(() => validateJWT("wrong", "secret")).toThrow(UnauthorizedError);
  });

  it("should throw Error after jwt token is expired", async () => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    expect(() => validateJWT(user1JWT, "secret1")).toThrow(UnauthorizedError);
    expect(() => validateJWT(user2JWT, "secret2")).toThrow(UnauthorizedError);
  });
});

describe("Authorization Header", () => {

  it("should return the token for correct header", () => {
    expect(extractBearerToken("Bearer jwt")).toBe("jwt");
  })

  it("should fail when header is messing", () => {
    expect(() => extractBearerToken("")).toThrow(BadRequestError);
  })

  it("should return token when header is too long", () => {
    expect(extractBearerToken("Bearer jwt token")).toBe("jwt");
  })

  it("should fail when header is using other Schema than Bearar", () => {
    expect(() => extractBearerToken("JWT jwt")).toThrow(BadRequestError);
  })

  it("should fail when header is messing jwt", () => {
    expect(() => extractBearerToken("Bearer")).toThrow(BadRequestError);
  })
})