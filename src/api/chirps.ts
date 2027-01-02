import { Request, Response } from "express";
import { BadRequestError, ForbiddenError, NotFoundError } from "./errors.js";
import { respondWithJSON } from "./json.js";
import { NewChirp } from "../db/schema.js";
import { createChirp, deleteChirp, getChirp, getChirps } from "../db/queries/chirps.js";
import { getBearerToken, validateJWT } from "./auth.js";
import { config } from "../config.js";

type parameters = {
  body: string;
};

function validateChirp(params: parameters) {
  if (!params.body) {
    throw new BadRequestError("Missing required field body string");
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

export async function handlerCreateChirp(req: Request, res: Response) {
  const params: parameters = req.body;
  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret);
  const newChirp: NewChirp = { body: validateChirp(params), userId: userId };
  const chirp = await createChirp(newChirp);
  if (!chirp) {
    throw new Error(`Chirp ${chirp} could not be created`);
  }
  
  respondWithJSON(res, 201, chirp);
}

export async function handlerGetChips(req: Request, res: Response) {
  const chirps = await getChirps();
  if (chirps.length === 0 || !chirps) {
    respondWithJSON(res, 200, {message: "There is no chirps currently for you!"})
  }
  respondWithJSON(res, 200, chirps)
}

export async function handlerGetChip(req: Request, res: Response) {
  const { chirpId } = req.params;

  if (!chirpId) {
    throw new BadRequestError("Provide a chirp ID");
  }
  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }
  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError(`No chirp with id ${chirpId} found`)
  }
  respondWithJSON(res, 200, chirp);
}

export async function handlerDeleteChirp(req: Request, res: Response) {
  const token = getBearerToken(req);
  const userId = validateJWT(token, config.jwt.secret);
  const { chirpId } = req.params;
  if (!chirpId) {
    throw new BadRequestError("Provide a chirp ID");
  }
  if (typeof chirpId !== "string") {
    throw new BadRequestError("Invalid chirp ID");
  }
  const chirp = await getChirp(chirpId);
  if (!chirp) {
    throw new NotFoundError("Chirp not found");
  }
  if (chirp.userId !== userId) {
    throw new ForbiddenError("You are not allowed to delete this chirp");
  }
  await deleteChirp(chirpId);
  respondWithJSON(res, 204, {});
}