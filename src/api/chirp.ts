import { Request, Response } from "express";
import { BadRequestError } from "./errors.js";
import { respondWithJSON } from "./json.js";
import { NewChirp } from "../db/schema.js";
import { createChirp } from "../db/queries/chirps.js";

type parameters = {
  body: string;
  userId: string;
};

export async function handlerCreateChirp(req: Request, res: Response) {
  const params: parameters = req.body;
  const newChirp: NewChirp = { body: validateChirp(params), userId: params.userId };
  const chirp = await createChirp(newChirp);
  if (!chirp) {
    throw new Error(`Chirp ${chirp} could not be created`);
  }
  
  respondWithJSON(res, 201, chirp);
}

function validateChirp(params: parameters) {
  if (!params.body) {
    throw new BadRequestError("Missing required field body string");
  }
  if (!params.userId) {
    throw new BadRequestError("Missing required field userId");
  }
  if (params.body.length > 140) {
    throw new BadRequestError("Chirp is too long. Max length is 140");
  }
  return getCleanedBody(params.body);
}

function getCleanedBody(body: string) {
  const cleanedBody: string[] = [];
  const profaneWords = new Set(["kerfuffle", "sharbert", "fornax"]);
  for (const word of body.split(" ")) {
    if (profaneWords.has(word.toLowerCase())) {
      cleanedBody.push("****");
      continue;
    }
    cleanedBody.push(word);
  }
  return cleanedBody.join(" ");
}