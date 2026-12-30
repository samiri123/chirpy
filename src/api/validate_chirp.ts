import { Request, Response } from "express";

export async function handlerValidateChirp(req: Request, res: Response) {
  type parameters = {
    body: string;
  };
  const params: parameters = req.body;

  if (params.body.length > 140) {
    throw new Error("Chirp is too long");
  }
  const cleanedBody: string[] = [];
  const profaneWords = new Set(["kerfuffle", "sharbert", "fornax"]);
  for (const word of params.body.split(" ")) {
    if (profaneWords.has(word.toLowerCase())) {
      cleanedBody.push("****");
      continue;
    }
    cleanedBody.push(word);
  }
  res.type("application/json").status(200).send({
    "cleanedBody": cleanedBody.join(" "),
  });
}
