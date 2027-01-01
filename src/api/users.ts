import { Request, Response } from "express";
import { createUser, getUserByEmail } from "../db/queries/users.js";
import { NewUser, User } from "../db/schema.js";
import { respondWithJSON } from "./json.js";
import { BadRequestError, NotFoundError, UnauthorizedError } from "./errors.js";
import { checkPasswordHash, hashPassword, makeJWT } from "./auth.js";
import { config } from "../config.js";

type parameters = {
  email: string;
  password: string;
  expiresInSeconds?: number;
};

type LoginResponse = User & {
  token: string;
};

export async function handlerCreateUser(req: Request, res: Response) {
  const params: parameters = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }
  const newUser: NewUser = {email: params.email, hashedPassword: await hashPassword(params.password)}
  const user = await createUser(newUser);
  if (!user) {
    throw new NotFoundError(`User ${user} could not be creted`);
  }
  respondWithJSON(res, 201, user);
}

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
    throw new UnauthorizedError("incorrect email or password");
  }
  let exp = config.jwt.defaultDuration;
  if (params.expiresInSeconds && exp > params.expiresInSeconds) {
    exp = params.expiresInSeconds;
  }
  const jwtToken = makeJWT(user.id, exp, config.jwt.secret) 
  const responseUser = {
    id: user.id,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
    email: user.email,
    token: jwtToken
  } as LoginResponse
  respondWithJSON(res, 200, responseUser);
}