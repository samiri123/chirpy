import { Request, Response } from "express";
import { config } from "../config.js";

export async function handlerMetrics(req: Request, res: Response) {
  res.set("Content-Type", "text/plain");
  res.send(`Hits: ${config.fileServerHits}`);
}

export async function handlerResetMetrics(req: Request, res: Response) {
  config.fileServerHits = 0;
  res.write("Hits reset to 0");
  res.end();
}