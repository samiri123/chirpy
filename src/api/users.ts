import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import { NewUser } from "../db/schema.js";
import {
  hashPassword
} from "./auth.js";
import { BadRequestError, NotFoundError } from "./errors.js";
import { respondWithJSON } from "./json.js";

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
