import * as argon2 from "argon2";
import { randomBytes } from "crypto";
import { Request, Response } from "express";
import jwt, { JwtPayload } from "jsonwebtoken";
import { config } from "../config.js";
import { createRefreshToken, getRefreshToken, revokToken } from "../db/queries/refresh_tokens.js";
import { getUserByEmail } from "../db/queries/users.js";
import { User } from "../db/schema.js";
import { BadRequestError, NotFoundError, NotAuthenticated } from "./errors.js";
import { respondWithJSON } from "./json.js";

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

export function makeJWT(
  userID: string,
  expiresIn: number,
  secret: string,
): string {
  const now = Math.floor(Date.now() / 1000);
  const payload: Payload = {
    iss: config.jwt.issuer,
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
    throw new NotAuthenticated("Invalid token");
  }

  if (decoded.iss !== config.jwt.issuer) {
    throw new NotAuthenticated("Invalid issuer");
  }

  if (!decoded.sub) {
    throw new NotAuthenticated("No user ID in token"); 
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
    throw new NotAuthenticated("Authorization header messing");
  }
  return extractBearerToken(authHeader)
}

export function makeRefreshToken(): string {
  const buf = randomBytes(256);
  return buf.toString("hex");
}


type parameters = {
  email: string;
  password: string;
};

type LoginResponse = User & {
  token: string;
  refreshToken: string;
};

export async function handlerLogin(req: Request, res: Response) {
  const params: parameters = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }
  const user = await getUserByEmail(params.email);
  if (!user) {
    throw new NotFoundError(`User ${user} does not exit yet`);
  }
  const valid = await checkPasswordHash(params.password, user.hashedPassword);
  if (!valid) {
    throw new NotAuthenticated("incorrect email or password");
  }
  const jwtToken = makeJWT(
    user.id,
    config.jwt.defaultDuration,
    config.jwt.secret,
  );
  const refreshToken = await createRefreshToken(
    makeRefreshToken(),
    user.id,
    config.jwt.refreshDuration,
  );
  const responseUser = {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    token: jwtToken,
    refreshToken: refreshToken,
  } satisfies LoginResponse;
  respondWithJSON(res, 200, responseUser);
}

export async function handlerRefreshToken(req: Request, res: Response) {
  const headerToken = getBearerToken(req);
  const dbToken = await getRefreshToken(headerToken);
  console.log(dbToken);
  if (
    !dbToken ||
    !dbToken.token ||
    Date.now() > dbToken.expiresAt.getTime() ||
    dbToken.revokedAt !== null
  ) {
    throw new NotAuthenticated("Invalid refresh token");
  }
  
  respondWithJSON(res, 200, {
    token: makeJWT(
      dbToken.userId,
      config.jwt.defaultDuration,
      config.jwt.secret,
    ),
  });
}

export async function handlerRevokeToken(req: Request, res: Response) {
  const headerToken = getBearerToken(req);
  const revokedToken = await revokToken(headerToken);
  if (!revokedToken) {
    throw new NotAuthenticated("refresh token does not exits")
  }
  respondWithJSON(res, 204, {}); // request was successful, but no respond body since 204
}