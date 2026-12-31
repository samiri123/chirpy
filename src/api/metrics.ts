import { Request, Response } from "express";
import { config } from "../config.js";
import { ForbiddenError } from "./errors.js";
import { resetUserTable } from "../db/queries/users.js";

export async function handlerMetrics(req: Request, res: Response) {
  res.set("Content-Type", "text/html; charset=utf-8");
  res.send(`<html>
    <body>
      <h1>Welcome, Chirpy Admin</h1>
      <p>Chirpy has been visited ${config.api.fileServerHits} times!</p>
    </body>
  </html>`);
}

export async function handlerResetMetrics(req: Request, res: Response) {
  if (config.api.platform !== "dev") {
    console.log(config.api.platform);
    throw new ForbiddenError("This endpoint is only executable in the dev environment ")
  }
  config.api.fileServerHits = 0;
  res.write("Hits reset to 0");
  await resetUserTable();
  res.write("\nUser table was truncated")
  res.end();
}