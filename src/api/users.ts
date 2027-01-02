import { Request, Response } from "express";
import { createUser, updateUser } from "../db/queries/users.js";
import { NewUser, User } from "../db/schema.js";
import {
  getBearerToken,
  hashPassword,
  validateJWT
} from "./auth.js";
import { BadRequestError, NotAuthenticated, NotFoundError } from "./errors.js";
import { respondWithJSON } from "./json.js";
import { config } from "../config.js";

type parameters = {
  email: string;
  password: string;
};

export async function handlerCreateUser(req: Request, res: Response) {
  const params: parameters = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }
  const newUser: NewUser = {
    email: params.email,
    hashedPassword: await hashPassword(params.password),
  };
  const user = await createUser(newUser);
  if (!user) {
    throw new NotFoundError(`User ${user} could not be creted`);
  }
  respondWithJSON(res, 201, user);
}

export async function handlerUpdateUser(req: Request, res: Response) {
  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret);
  const params: parameters = req.body;
  if (!params.email || !params.password) {
    throw new BadRequestError("Missing required fields");
  }
  const user = await updateUser(userId, params.email, params.password);
  if (!user) {
    throw new NotFoundError("user could not be updated");
  }
  respondWithJSON(res, 200, user);
}