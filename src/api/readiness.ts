import { Request, Response } from "express";

export async function handlerReadiness(req: Request, res: Response) {
  res.set({
    'Content-Type': 'text/plain'
  }).status(200).send('OK');
  res.charset = 'utf-8';
}