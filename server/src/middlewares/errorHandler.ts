import { NextFunction, Request, Response } from "express";

export function errorHandler(err: any, _req: Request, res: Response, _next: NextFunction) {
  console.error("API error:", err);

  const status = Number(err?.status || 500);
  const message = String(err?.message || "Internal Server Error");

  res.status(status).json({ ok: false, error: message });
}
