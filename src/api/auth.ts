import * as argon2 from "argon2";
import jwt, { JsonWebTokenError, JwtPayload } from "jsonwebtoken";
import { BadRequestError, UnauthorizedError } from "./errors.js";
import { Request } from "express";

export async function hashPassword(password: string) {
  const hash = await argon2.hash(password);
  return hash;
}

export async function checkPasswordHash(password: string, hash: string) {
  if (!password) return false;
  try {
    return await argon2.verify(hash, password);
  } catch {
    return false;
  }
}

export type Payload = Pick<JwtPayload, "iss" | "sub" | "iat" | "exp">;
const TOKEN_ISSUER = "chirpy";

export function makeJWT(
  userID: string,
  expiresIn: number,
  secret: string,
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: Payload = {
    iss: TOKEN_ISSUER,
    sub: userID,
    iat: now,
    exp: now + expiresIn,
  };
  return jwt.sign(payload, secret, { algorithm: "HS256" });
}

export function validateJWT(tokenString: string, secret: string): string {
  let decoded: Payload;
  try {
    decoded = jwt.verify(tokenString, secret) as JwtPayload;
  } catch (err) {
    throw new UnauthorizedError("Invalid token");
  }

  if (decoded.iss !== TOKEN_ISSUER) {
    throw new UnauthorizedError("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new UnauthorizedError("No user ID in token"); 
  }
  return decoded.sub;
}

export function extractBearerToken(header: string) {
  const splitAuth = header.split(" ");
  if (
    splitAuth.length < 2 ||
    splitAuth[0] !== "Bearer" ||
    splitAuth[1] === ""
  ) {
    throw new BadRequestError("Malformed authorization header");
  }
  return splitAuth[1];
}

export function getBearerToken(req: Request): string {
  const authHeader = req.get("authorization");
  if (!authHeader) {
    throw new UnauthorizedError("Authorization header messing");
  }
  return extractBearerToken(authHeader)
}