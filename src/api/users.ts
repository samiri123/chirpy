import { Request, Response } from "express";
import { createUser } from "../db/queries/users.js";
import { NewUser } from "../db/schema.js";
import { respondWithJSON } from "./json.js";
import { BadRequestError } from "./errors.js";

export async function handlerCreateUser(req: Request, res: Response) {
  type parameters = {
    email: string;
  };
  const params: parameters = req.body;
  if (!params.email) {
    throw new BadRequestError("Missing required fields");
  }
  const newUser: NewUser = {email: params.email}
  const user = await createUser(newUser);
  if (!user) {
    throw new Error(`User ${user} could not be creted`);
  }
  respondWithJSON(res, 201, user);
}